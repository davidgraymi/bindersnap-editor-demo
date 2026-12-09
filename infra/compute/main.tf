# Compute module: EC2 instance, security group, EBS, IAM instance profile.
#
# This is the missing piece the architect flagged — the actual box that runs
# Gitea + the API was created by hand. This module makes it reproducible.
#
# Usage:
#   cd infra/compute
#   terraform init -backend-config=../state/backend.hcl
#   terraform plan -var-file=terraform.tfvars
#   terraform apply -var-file=terraform.tfvars
#
# To rebuild from scratch: terraform destroy && terraform apply
# The EBS data volume is RETAINED on destroy to protect Gitea data.
#
# `hosted = false` is Bindersnap closed (docs/ops/hosting.md): no instance and
# no data volume, nothing billing by the hour. `bun run hosting closed`
# snapshots the volume and takes it out of state first, so prevent_destroy
# still stands between a plain apply and the data. Reopening builds the
# volume from that snapshot (data_volume_snapshot_id) and a fresh instance.

terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  backend "s3" {
    key = "compute/terraform.tfstate"
  }
}

provider "aws" {
  region = var.aws_region
}

# ---------- Variables ----------

variable "aws_region" {
  description = "AWS region for all compute resources"
  type        = string
  default     = "us-east-1"
}

variable "project" {
  description = "Project name for resource tagging"
  type        = string
  default     = "bindersnap"
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "prod"
}

variable "instance_type" {
  description = "EC2 instance type. t4g.medium (4 GiB): t4g.small's 2 GiB left too little headroom for Gitea, the API, Litestream and cloudflared together. Root volume is 30 GB (AL2023 ARM64 snapshot minimum)."
  type        = string
  default     = "t4g.medium"
}

variable "ami_id" {
  description = "AMI ID — use latest Amazon Linux 2023 ARM64. Set to null to auto-discover."
  type        = string
  default     = null
}

variable "vpc_id" {
  description = "VPC ID. Defaults to the default VPC if null."
  type        = string
  default     = null
}

variable "subnet_id" {
  description = "Subnet ID for the instance. Defaults to the first default subnet if null."
  type        = string
  default     = null
}

variable "data_volume_size_gb" {
  description = "EBS gp3 volume size in GB for Gitea data + API sessions. Growing it is in place; the deploy grows the filesystem to match."
  type        = number
  default     = 50
}

variable "data_volume_snapshot_id" {
  description = <<-EOT
    Snapshot to build the data volume from, for a restore (docs/ops/restore.md).
    Only read when the volume is created: set it, `terraform state rm
    aws_ebs_volume.data`, then apply. Leave null otherwise.
  EOT
  type        = string
  default     = null
}

variable "hosted" {
  description = "false while Bindersnap is closed: no instance, no data volume (docs/ops/hosting.md). infra/apply-all.sh sets it from HOSTING."
  type        = bool
  default     = true
}

variable "data_volume_device_name" {
  description = "Device name for the data EBS volume"
  type        = string
  default     = "/dev/xvdf"
}

# ---------- Data sources ----------

# Auto-discover latest AL2023 ARM64 AMI if not pinned
data "aws_ami" "al2023_arm64" {
  count       = var.ami_id == null ? 1 : 0
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-*-arm64"]
  }

  filter {
    name   = "architecture"
    values = ["arm64"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

data "aws_vpc" "selected" {
  id      = var.vpc_id
  default = var.vpc_id == null ? true : null
}

data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.selected.id]
  }

  filter {
    name   = "default-for-az"
    values = ["true"]
  }
}

data "aws_subnet" "selected" {
  id = var.subnet_id != null ? var.subnet_id : data.aws_subnets.default.ids[0]
}

locals {
  ami_id    = var.ami_id != null ? var.ami_id : data.aws_ami.al2023_arm64[0].id
  subnet_id = var.subnet_id != null ? var.subnet_id : data.aws_subnets.default.ids[0]

  common_tags = {
    Project     = var.project
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# ---------- Security Group ----------

resource "aws_security_group" "app" {
  name_prefix = "${var.project}-app-"
  description = "Bindersnap prod: nothing inbound, all outbound"
  vpc_id      = data.aws_vpc.selected.id

  tags = merge(local.common_tags, { Name = "${var.project}-app" })

  lifecycle {
    create_before_destroy = true
  }
}

# No ingress rules, on purpose. Web traffic arrives through the Cloudflare
# Tunnel, which cloudflared opens outbound from the host (infra/edge), and
# operators come in through SSM Session Manager, which is outbound too.
# Port 80, 443 and 22 are closed to the whole internet.

resource "aws_vpc_security_group_egress_rule" "all" {
  security_group_id = aws_security_group.app.id
  description       = "All outbound"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}

# ---------- IAM Instance Profile ----------

data "aws_iam_policy_document" "ec2_assume" {
  statement {
    effect = "Allow"
    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
    actions = ["sts:AssumeRole"]
  }
}

resource "aws_iam_role" "instance" {
  name               = "${var.project}-${var.environment}-instance"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume.json
  tags               = local.common_tags
}

# SSM Session Manager (replaces SSH for most ops)
resource "aws_iam_role_policy_attachment" "ssm_core" {
  role       = aws_iam_role.instance.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

# CloudWatch agent (needed for disk metrics — concern #6)
resource "aws_iam_role_policy_attachment" "cloudwatch_agent" {
  role       = aws_iam_role.instance.name
  policy_arn = "arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy"
}

resource "aws_iam_instance_profile" "instance" {
  name = "${var.project}-${var.environment}-instance"
  role = aws_iam_role.instance.name
  tags = local.common_tags
}

# ---------- Public IPv4 ----------
# No Elastic IP: nothing connects to the host by address any more (DNS points
# at the tunnel). The instance keeps the public IPv4 the default subnet assigns
# at launch, because SSM, the image pulls, SES and S3 all go out through it.

# ---------- EBS Data Volume ----------
# Retained on destroy to protect Gitea data.

resource "aws_ebs_volume" "data" {
  count = var.hosted ? 1 : 0

  availability_zone = data.aws_subnet.selected.availability_zone
  size              = var.data_volume_size_gb
  type              = "gp3"
  encrypted         = true
  snapshot_id       = var.data_volume_snapshot_id

  tags = merge(local.common_tags, {
    Name   = "${var.project}-data"
    Backup = "daily" # Picked up by DLM policy in backups module
  })

  lifecycle {
    prevent_destroy = true
    # A restored volume keeps the snapshot it came from; clearing the variable
    # afterwards must not try to replace it.
    ignore_changes = [snapshot_id]
  }
}

# ---------- EC2 Instance ----------

resource "aws_instance" "app" {
  count = var.hosted ? 1 : 0

  ami                    = local.ami_id
  instance_type          = var.instance_type
  subnet_id              = local.subnet_id
  vpc_security_group_ids = [aws_security_group.app.id]
  iam_instance_profile   = aws_iam_instance_profile.instance.name

  # Host configuration is owned by deploy/ (pyinfra). User-data only confirms
  # the SSM agent is running so a fresh host is reachable over SSH-through-SSM.
  user_data_base64            = base64gzip(file("${path.module}/user-data.sh"))
  user_data_replace_on_change = false

  metadata_options {
    http_endpoint = "enabled"
    http_tokens   = "required" # IMDSv2 only
  }

  root_block_device {
    volume_size = 30
    volume_type = "gp3"
    encrypted   = true
  }

  tags = merge(local.common_tags, { Name = "${var.project}-app" })

  lifecycle {
    ignore_changes = [ami] # Keep AMI rotation explicit while surfacing user-data drift.
  }
}

resource "aws_volume_attachment" "data" {
  count = var.hosted ? 1 : 0

  device_name = var.data_volume_device_name
  volume_id   = aws_ebs_volume.data[0].id
  instance_id = aws_instance.app[0].id
}

# Before `hosted`, these had no count; their state moves to index 0.
moved {
  from = aws_ebs_volume.data
  to   = aws_ebs_volume.data[0]
}

moved {
  from = aws_instance.app
  to   = aws_instance.app[0]
}

moved {
  from = aws_volume_attachment.data
  to   = aws_volume_attachment.data[0]
}

# ---------- Outputs ----------

output "instance_id" {
  description = "EC2 instance ID (consumed by monitoring and CI modules); null while closed"
  value       = one(aws_instance.app[*].id)
}

output "instance_public_ip" {
  description = "Public IPv4 the instance uses for outbound traffic (accepts nothing inbound)"
  value       = one(aws_instance.app[*].public_ip)
}

output "instance_role_name" {
  description = "IAM role name (consumed by secrets and backups modules for policy attachment)"
  value       = aws_iam_role.instance.name
}

output "instance_profile_name" {
  description = "IAM instance profile name"
  value       = aws_iam_instance_profile.instance.name
}

output "security_group_id" {
  description = "Security group ID"
  value       = aws_security_group.app.id
}

output "data_volume_id" {
  description = "EBS data volume ID (consumed by backups module for DLM tagging); null while closed"
  value       = one(aws_ebs_volume.data[*].id)
}

# Harbor orders platform on AWS (fictional, for import testing only).
terraform {
  required_providers {
    aws = {
      source = "hashicorp/aws"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

resource "aws_vpc" "harbor" {
  cidr_block = "10.20.0.0/16"
  tags = {
    Name = "harbor-vpc"
  }
}

resource "aws_subnet" "public_a" {
  vpc_id            = aws_vpc.harbor.id
  cidr_block        = "10.20.1.0/24"
  availability_zone = "us-east-1a"
}

resource "aws_subnet" "private_a" {
  vpc_id            = aws_vpc.harbor.id
  cidr_block        = "10.20.11.0/24"
  availability_zone = "us-east-1a"
}

resource "aws_lb" "orders" {
  name               = "harbor-orders-lb"
  load_balancer_type = "application"
  subnets            = [aws_subnet.public_a.id]
}

resource "aws_ecs_cluster" "harbor" {
  name = "harbor"
}

resource "aws_ecs_service" "orders_api" {
  name            = "orders-api"
  cluster         = aws_ecs_cluster.harbor.id
  desired_count   = 3
  launch_type     = "FARGATE"
  task_definition = "harbor-orders-api:1"

  network_configuration {
    subnets = [aws_subnet.private_a.id]
  }

  load_balancer {
    target_group_arn = aws_lb.orders.arn
    container_name   = "api"
    container_port   = 8080
  }

  depends_on = [aws_db_instance.orders, aws_elasticache_cluster.cache, aws_sqs_queue.order_events]
}

resource "aws_db_subnet_group" "orders" {
  name       = "harbor-orders"
  subnet_ids = [aws_subnet.private_a.id]
}

resource "aws_db_instance" "orders" {
  identifier           = "harbor-orders-db"
  engine               = "postgres"
  instance_class       = "db.t3.medium"
  allocated_storage    = 20
  db_subnet_group_name = aws_db_subnet_group.orders.name
  username             = "harbor"
  manage_master_user_password = true
}

resource "aws_elasticache_cluster" "cache" {
  cluster_id      = "harbor-cache"
  engine          = "redis"
  node_type       = "cache.t3.small"
  num_cache_nodes = 1
  subnet_group_name = aws_db_subnet_group.orders.name
}

resource "aws_sqs_queue" "order_events" {
  name = "harbor-order-events"
}

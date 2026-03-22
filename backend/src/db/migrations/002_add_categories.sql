ALTER TABLE cost_records ADD COLUMN IF NOT EXISTS service_category VARCHAR(100) DEFAULT 'Uncategorized';

-- Update existing records based on name patterns
UPDATE cost_records SET service_category = 'Compute' WHERE service_name ILIKE '%EC2%' OR service_name ILIKE '%Virtual Machine%' OR service_name ILIKE '%instance%' OR service_name ILIKE '%Lambda%' OR service_name ILIKE '%Function%' OR service_name ILIKE '%Kubernetes%' OR service_name ILIKE '%GKE%' OR service_name ILIKE '%AKS%' OR service_name ILIKE '%EKS%' OR service_name ILIKE '%ECS%';
UPDATE cost_records SET service_category = 'Storage' WHERE service_name ILIKE '%S3%' OR service_name ILIKE '%Storage%' OR service_name ILIKE '%Disk%' OR service_name ILIKE '%EBS%' OR service_name ILIKE '%Files%';
UPDATE cost_records SET service_category = 'Database' WHERE service_name ILIKE '%RDS%' OR service_name ILIKE '%SQL%' OR service_name ILIKE '%Database%' OR service_name ILIKE '%Dynamo%' OR service_name ILIKE '%Cosmos%' OR service_name ILIKE '%Firestore%' OR service_name ILIKE '%Table%';
UPDATE cost_records SET service_category = 'Networking' WHERE service_name ILIKE '%VPC%' OR service_name ILIKE '%Network%' OR service_name ILIKE '%Load Balancer%' OR service_name ILIKE '%NAT%' OR service_name ILIKE '%Egress%';
UPDATE cost_records SET service_category = 'Security & IAM' WHERE service_name ILIKE '%IAM%' OR service_name ILIKE '%KMS%' OR service_name ILIKE '%Secret%' OR service_name ILIKE '%Vault%' OR service_name ILIKE '%AD%' OR service_name ILIKE '%Security%';
UPDATE cost_records SET service_category = 'Monitoring' WHERE service_name ILIKE '%Monitor%' OR service_name ILIKE '%Logging%' OR service_name ILIKE '%CloudWatch%' OR service_name ILIKE '%Trace%' OR service_name ILIKE '%Insights%';
UPDATE cost_records SET service_category = 'API & Integration' WHERE service_name ILIKE '%API%' OR service_name ILIKE '%Queue%' OR service_name ILIKE '%Notification%' OR service_name ILIKE '%Pub/Sub%' OR service_name ILIKE '%SQS%' OR service_name ILIKE '%SNS%';
UPDATE cost_records SET service_category = 'CDN & DNS' WHERE service_name ILIKE '%CloudFront%' OR service_name ILIKE '%Route 53%' OR service_name ILIKE '%CDN%' OR service_name ILIKE '%DNS%';
UPDATE cost_records SET service_category = 'AI & Machine Learning' WHERE service_name ILIKE '%SageMaker%' OR service_name ILIKE '%Vertex%' OR service_name ILIKE '%Cognitive%' OR service_name ILIKE '%Machine Learning%';
UPDATE cost_records SET service_category = 'DevOps' WHERE service_name ILIKE '%Build%' OR service_name ILIKE '%Deploy%' OR service_name ILIKE '%Pipeline%';
UPDATE cost_records SET service_category = 'IoT' WHERE service_name ILIKE '%IoT%' OR service_name ILIKE '%Edge%';


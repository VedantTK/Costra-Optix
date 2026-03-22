const categoryMap = {
  // Networking & Data Transfer
  'Virtual Private Cloud': 'Networking',
  'VPC': 'Networking',
  'NAT Gateway': 'Networking',
  'Elastic Load Balancer': 'Networking',
  'ELB': 'Networking',
  'Direct Connect': 'Networking',
  'Data Transfer': 'Networking',
  'Virtual Network': 'Networking',
  'Load Balancer': 'Networking',
  'Application Gateway': 'Networking',
  'ExpressRoute': 'Networking',
  'Bandwidth': 'Networking',
  'Cloud Load Balancing': 'Networking',
  'Cloud NAT': 'Networking',
  'Interconnect': 'Networking',
  'Egress': 'Networking',

  // Storage & Backups
  'Simple Storage Service': 'Storage',
  'S3': 'Storage',
  'Elastic Block Store': 'Storage',
  'EBS': 'Storage',
  'Elastic File System': 'Storage',
  'EFS': 'Storage',
  'Glacier': 'Storage',
  'Backup': 'Storage',
  'Storage Gateway': 'Storage',
  'Blob Storage': 'Storage',
  'Disk Storage': 'Storage',
  'Azure Files': 'Storage',
  'Cloud Storage': 'Storage',
  'Persistent Disk': 'Storage',
  'Filestore': 'Storage',

  // Compute
  'Elastic Compute Cloud': 'Compute',
  'EC2': 'Compute',
  'Lambda': 'Compute',
  'Elastic Container Service': 'Compute',
  'ECS': 'Compute',
  'Elastic Kubernetes Service': 'Compute',
  'EKS': 'Compute',
  'Virtual Machines': 'Compute',
  'Functions': 'Compute',
  'Azure Kubernetes Service': 'Compute',
  'AKS': 'Compute',
  'Compute Engine': 'Compute',
  'Cloud Functions': 'Compute',
  'Kubernetes Engine': 'Compute',
  'GKE': 'Compute',

  // Databases & Caches
  'Relational Database Service': 'Database',
  'RDS': 'Database',
  'DynamoDB': 'Database',
  'ElastiCache': 'Database',
  'Aurora': 'Database',
  'DocumentDB': 'Database',
  'SQL Database': 'Database',
  'Cosmos DB': 'Database',
  'Azure Cache for Redis': 'Database',
  'Cloud SQL': 'Database',
  'Firestore': 'Database',
  'Datastore': 'Database',
  'Memorystore': 'Database',
  'Bigtable': 'Database',

  // Monitoring, Logging & Observability
  'CloudWatch': 'Monitoring',
  'CloudTrail': 'Monitoring',
  'X-Ray': 'Monitoring',
  'Azure Monitor': 'Monitoring',
  'Log Analytics': 'Monitoring',
  'Application Insights': 'Monitoring',
  'Cloud Monitoring': 'Monitoring',
  'Cloud Logging': 'Monitoring',
  'Trace': 'Monitoring',

  // API / Integration Services
  'API Gateway': 'API & Integration',
  'Step Functions': 'API & Integration',
  'SQS': 'API & Integration',
  'Simple Queue Service': 'API & Integration',
  'SNS': 'API & Integration',
  'Simple Notification Service': 'API & Integration',
  'EventBridge': 'API & Integration',
  'API Management': 'API & Integration',
  'Logic Apps': 'API & Integration',
  'Service Bus': 'API & Integration',
  'Event Grid': 'API & Integration',
  'Workflows': 'API & Integration',
  'Pub/Sub': 'API & Integration',
  'Cloud Tasks': 'API & Integration',

  // Security & Secrets Management
  'Secrets Manager': 'Security & IAM',
  'Key Management Service': 'Security & IAM',
  'KMS': 'Security & IAM',
  'Identity and Access Management': 'Security & IAM',
  'IAM': 'Security & IAM',
  'Key Vault': 'Security & IAM',
  'Azure AD': 'Security & IAM',
  'Active Directory': 'Security & IAM',
  'Security Center': 'Security & IAM',
  'Secret Manager': 'Security & IAM',
  'Cloud KMS': 'Security & IAM',

  // CDN & DNS
  'CloudFront': 'CDN & DNS',
  'Route 53': 'CDN & DNS',
  'Azure CDN': 'CDN & DNS',
  'Azure DNS': 'CDN & DNS',
  'Cloud CDN': 'CDN & DNS',
  'Cloud DNS': 'CDN & DNS',

  // AI / ML Services
  'SageMaker': 'AI & Machine Learning',
  'Rekognition': 'AI & Machine Learning',
  'Comprehend': 'AI & Machine Learning',
  'Azure Machine Learning': 'AI & Machine Learning',
  'Cognitive Services': 'AI & Machine Learning',
  'Vertex AI': 'AI & Machine Learning',
  'AI Platform': 'AI & Machine Learning',
  'Vision AI': 'AI & Machine Learning',

  // Developer Tools / DevOps
  'CodeBuild': 'DevOps',
  'CodeDeploy': 'DevOps',
  'CodePipeline': 'DevOps',
  'DevOps': 'DevOps',
  'Pipelines': 'DevOps',
  'Repos': 'DevOps',
  'Cloud Build': 'DevOps',
  'Cloud Deploy': 'DevOps',
  'Artifact Registry': 'DevOps',

  // IoT / Edge Services
  'IoT Core': 'IoT',
  'Greengrass': 'IoT',
  'IoT Hub': 'IoT',
  'IoT Edge': 'IoT',
  'Edge TPU': 'IoT'
};

const categorizeService = (serviceName) => {
  for (const [key, category] of Object.entries(categoryMap)) {
    if (serviceName.toLowerCase().includes(key.toLowerCase())) {
      return category;
    }
  }
  return 'Uncategorized';
};

module.exports = { categorizeService };

// Mock data for immediate design testing
const mockThreatModelData: ThreatModelData = {
  metadata: {
    provider: "aws",
    service: "S3",
    service_name: "Amazon Simple Storage Service (Amazon S3)",
    version: "20220420",
    scf_version: "2022.2.1",
    license: "ThreatModel for Amazon Simple Storage Service (Amazon S3), by TrustOnCloud, under a Creative Commons Attribution-ShareAlike 4.0 International License (CC BY-SA 4.0). Find latest source at https://github.com/trustoncloud/threatmodel-for-aws-s3",
    source: "https://github.com/trustoncloud/threatmodel-for-aws-s3"
  },
  scorecard: {
    identity_management: {
      score: "AWS IAM, bucket ACL, object ACL"
    },
    resource_based: {
      score: "Bucket"
    },
    network_filtering: {
      score: "No"
    },
    encryption_at_rest: {
      score: "Yes (SSE-KMS, SSE-S3, SSE-C)"
    },
    encryption_in_transit: {
      score: "Yes, but HTTP supported"
    },
    aws_cloudformation: {
      score: "6"
    },
    aws_tag_based_abac: {
      score: "Yes"
    },
    aws_cloudwatch_events: {
      score: "via CloudTrail"
    },
    aws_vpc_endpoint: {
      score: "Yes (Interface + Gateway)"
    },
    aws_vpc_endpoint_policy: {
      score: "Yes"
    },
    gcp_vpc_service_controls: {
      score: "-"
    },
    number_of_actions: {
      score: 188
    },
    number_of_iam_permissions: {
      score: 159
    },
    number_of_events: {
      score: 156
    },
    event_coverage: {
      score: "100.0"
    },
    api_without_event: {
      score: 0
    }
  },
  feature_classes: {
    "S3.FC1": {
      order: 1,
      name: "Object Storage",
      class_relationship: ["S3.FC2", "S3.FC3"],
      description: "Core storage functionality for objects",
      long_description: "Provides scalable object storage with high durability and availability"
    },
    "S3.FC2": {
      order: 2,
      name: "API Gateway",
      class_relationship: ["S3.FC1", "S3.FC4"],
      description: "Manages API access and routing",
      long_description: "Handles HTTP requests and provides authentication and rate limiting"
    },
    "S3.FC3": {
      order: 3,
      name: "Identity & Access Management",
      class_relationship: ["S3.FC1", "S3.FC2"],
      description: "User and permission management",
      long_description: "Controls who can access what resources and how"
    },
    "S3.FC4": {
      order: 4,
      name: "Monitoring & Logging",
      class_relationship: ["S3.FC1", "S3.FC2"],
      description: "Security event monitoring",
      long_description: "Tracks access patterns and security events"
    },
    "S3.FC5": {
      order: 5,
      name: "Bucket Management",
      class_relationship: ["S3.FC1", "S3.FC3"],
      description: "Bucket lifecycle and configuration",
      long_description: "Manages bucket policies, versioning, and lifecycle rules"
    }
  },
  threats: {
    "S3.T1": {
      feature_class: "S3.FC5",
      name: "Bucket takeover to gather data",
      description: "Bucket names are globally unique and can be recreated after 1 hour from deletion in another AWS account. An attacker can recreate the same bucket name of a deleted bucket you used to own to collect any new data uploaded by a non-updated party, do a DNS takeover (using a non-deleted CNAME / CloudFront origin to the bucket), or use remaining permissions to exfiltrate data.",
      access: { "OPTIONAL": "s3:DeleteBucket" },
      hlgoal: "DataTheft",
      mitre_attack: "TA0009,T1586",
      cvss: "CVSS:3.1/AV:N/AC:L/PR:H/UI:R/S:U/C:H/I:L/A:N",
      retired: "false",
      cvss_severity: "MEDIUM",
      cvss_score: 5.2
    },
    "S3.T2": {
      feature_class: "S3.FC1",
      name: "Data exfiltration via public access",
      description: "S3 buckets configured with public read access allow unauthorized users to download sensitive data, leading to data breaches and compliance violations.",
      access: { "REQUIRED": "s3:GetObject" },
      hlgoal: "DataTheft",
      mitre_attack: "T1530",
      cvss: "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N",
      retired: "false",
      cvss_severity: "HIGH",
      cvss_score: 7.5
    },
    "S3.T3": {
      feature_class: "S3.FC3",
      name: "Privilege escalation via IAM policies",
      description: "Overly permissive IAM policies allow users to escalate their privileges and access resources beyond their intended scope.",
      access: { "REQUIRED": "iam:PutUserPolicy" },
      hlgoal: "PrivilegeEscalation",
      mitre_attack: "T1068",
      cvss: "CVSS:3.1/AV:N/AC:L/PR:H/UI:N/S:U/C:H/I:H/A:N",
      retired: "false",
      cvss_severity: "HIGH",
      cvss_score: 8.0
    }
  },
  control_objectives: {
    "S3.CO1": {
      description: "Ensure data confidentiality, integrity, and availability through proper access controls and encryption",
      scf: "DP.1"
    },
    "S3.CO2": {
      description: "Implement proper authentication and authorization mechanisms for all S3 operations",
      scf: "AC.1"
    },
    "S3.CO3": {
      description: "Monitor and detect security events and unauthorized access attempts",
      scf: "MO.1"
    },
    "S3.CO4": {
      description: "Establish incident response procedures for S3-related security incidents",
      scf: "IR.1"
    }
  },
  controls: {
    "S3.C1": {
      coso: "Preventative",
      nist_csf: "Protect",
      objective: "S3.CO1",
      retired: "false",
      assured_by: "S3.C2",
      depends_on: "S3.C119",
      description: "Block all unencrypted requests and unauthorized TLS version(s) from IAM entities you control (e.g. by denying all unencrypted requests with the condition \"aws:SecureTransport\" = False, or by using \"s3:TlsVersion\" !=<i>authorized TLS version(s)</i>, using an SCP on your AWS Organization root node).",
      testing: "Make an unencrypted S3 API call; it should be denied.",
      effort: "Low",
      mitigate: [
        {
          threat: "S3.T12",
          impact: "Very High",
          priority: 4.0,
          max_dependency: null,
          priority_overall: 4.0,
          cvss: "Medium"
        },
        {
          threat: "S3.T34",
          impact: "High",
          priority: 4.0,
          max_dependency: null,
          priority_overall: 4.0,
          cvss: "Medium"
        }
      ],
      feature_class: ["S3.FC1", "S3.FC5"],
      weighted_priority: "High",
      weighted_priority_score: 3,
      queryable_objective_id: 1,
      queryable_id: 1
    },
    "S3.C2": {
      coso: "Preventative",
      nist_csf: "Protect",
      objective: "S3.CO2",
      retired: "false",
      assured_by: "S3.C3",
      depends_on: "S3.C1",
      description: "Implement restrictive bucket access policies that deny public access and enforce least privilege principles.",
      testing: "Verify bucket policies deny public access and restrict permissions appropriately.",
      effort: "Medium",
      mitigate: [
        {
          threat: "S3.T2",
          impact: "Very High",
          priority: 1.0,
          max_dependency: null,
          priority_overall: 1.0,
          cvss: "High"
        }
      ],
      feature_class: ["S3.FC1", "S3.FC3"],
      weighted_priority: "Critical",
      weighted_priority_score: 5,
      queryable_objective_id: 2,
      queryable_id: 2
    },
    "S3.C3": {
      coso: "Detective",
      nist_csf: "Detect",
      objective: "S3.CO3",
      retired: "false",
      assured_by: "AWS CloudTrail",
      depends_on: "S3.C2",
      description: "Enable comprehensive API call logging through CloudTrail to monitor all S3 operations and detect suspicious activities.",
      testing: "Verify CloudTrail logs are being generated and stored securely.",
      effort: "Low",
      mitigate: [
        {
          threat: "S3.T1",
          impact: "High",
          priority: 3.0,
          max_dependency: null,
          priority_overall: 3.0,
          cvss: "Medium"
        }
      ],
      feature_class: ["S3.FC4"],
      weighted_priority: "Medium",
      weighted_priority_score: 2,
      queryable_objective_id: 3,
      queryable_id: 3
    }
  },
  actions: {
    "S3.A1": {
      action_description: "Retrieve objects from S3 buckets with proper authentication and authorization",
      api: "GetObject",
      endpoint: "/{bucket}/{key}",
      feature_class: "S3.FC1",
      feature_class_action_type: "Read",
      iam_permission: "s3:GetObject",
      event_name: "GetObject",
      stage: "Execution",
      action_id_int: 1
    },
    "S3.A2": {
      action_description: "Upload objects to S3 buckets with encryption and access controls",
      api: "PutObject",
      endpoint: "/{bucket}/{key}",
      feature_class: "S3.FC1",
      feature_class_action_type: "Write",
      iam_permission: "s3:PutObject",
      event_name: "PutObject",
      stage: "Execution",
      action_id_int: 2
    },
    "S3.A3": {
      action_description: "Delete objects from S3 buckets with proper permissions",
      api: "DeleteObject",
      endpoint: "/{bucket}/{key}",
      feature_class: "S3.FC1",
      feature_class_action_type: "Delete",
      iam_permission: "s3:DeleteObject",
      event_name: "DeleteObject",
      stage: "Execution",
      action_id_int: 3
    },
    "S3.A4": {
      action_description: "List contents of S3 buckets with access controls",
      api: "ListBucket",
      endpoint: "/{bucket}",
      feature_class: "S3.FC1",
      feature_class_action_type: "List",
      iam_permission: "s3:ListBucket",
      event_name: "ListBucket",
      stage: "Execution",
      action_id_int: 4
    },
    "S3.A5": {
      action_description: "Manage bucket policies and access controls",
      api: "PutBucketPolicy",
      endpoint: "/{bucket}",
      feature_class: "S3.FC5",
      feature_class_action_type: "Configure",
      iam_permission: "s3:PutBucketPolicy",
      event_name: "PutBucketPolicy",
      stage: "Configuration",
      action_id_int: 5
    }
  }
};

const mockAzureData: ThreatModelData = {
  metadata: {
    provider: "azure",
    service: "Storage",
    service_name: "Azure Storage",
    version: "20220420",
    license: "ThreatModel for Azure Storage, by TrustOnCloud, under a Creative Commons Attribution-ShareAlike 4.0 International License (CC BY-SA 4.0). Find latest source at https://github.com/trustoncloud/threatmodel-for-azure-storage",
    source: "https://github.com/trustoncloud/threatmodel-for-azure-storage"
  },
  scorecard: {
    global_assurance_program: {
      score: "-"
    },
    specific_assurance_program: {
      score: "-"
    },
    identity_management: {
      score: "Azure IAM"
    },
    resource_based: {
      score: "DFS ACL, file share ACL, queue ACL, table ACL, storage account access keys, SAS tokens"
    },
    network_filtering: {
      score: "VNET security, Storage Account Firewall"
    },
    encryption_at_rest: {
      score: "Yes"
    },
    encryption_in_transit: {
      score: "Yes"
    },
    aws_cloudformation: {
      score: "-"
    },
    aws_tag_based_abac: {
      score: "-"
    },
    aws_cloudwatch_events: {
      score: "-"
    },
    aws_vpc_endpoint: {
      score: "-"
    },
    aws_vpc_endpoint_Policy: {
      score: "-"
    },
    aws_resource_level: {
      score: "-"
    },
    gcp_vpc_service_controls: {
      score: "-"
    },
    number_of_actions: {
      score: 165
    },
    number_of_iam_permissions: {
      score: 139
    },
    number_of_events: {
      score: 164
    },
    event_coverage: {
      score: "99.4"
    },
    api_without_event: {
      score: 1
    }
  },
  feature_classes: {
    "blob_storage": {
      order: 1,
      name: "Blob Storage",
      class_relationship: ["api_management", "azure_ad"],
      description: "Object storage for unstructured data",
      long_description: "Scalable blob storage with tiered access options"
    },
    "api_management": {
      order: 2,
      name: "API Management",
      class_relationship: ["blob_storage", "monitoring"],
      description: "API gateway and management",
      long_description: "Handles API versioning and security"
    }
  },
  threats: {
    "data_breach": {
      feature_class: "blob_storage",
      name: "Data Breach",
      description: "Unauthorized access to sensitive data",
      access: { "vector": "API", "method": "GET" },
      hlgoal: "Confidentiality",
      mitre_attack: "T1530",
      cvss: "8.0",
      retired: "false",
      cvss_severity: "HIGH",
      cvss_score: 8.0
    }
  },
  control_objectives: {
    "data_security": {
      description: "Protect data from unauthorized access",
      scf: "DS.1"
    }
  },
  controls: {
    "encryption": {
      coso: "CC6.1",
      nist_csf: "PR.DS-1",
      objective: "data_security",
      retired: "false",
      assured_by: "Azure Key Vault",
      depends_on: "key_management",
      description: "Encrypt data at rest and in transit",
      testing: "Automated",
      effort: "Low",
      mitigate: [
        {
          threat: "data_breach",
          impact: "High",
          priority: 1,
          max_dependency: null,
          priority_overall: 1,
          cvss: "8.0"
        }
      ],
      feature_class: ["blob_storage"],
      weighted_priority: "Critical",
      weighted_priority_score: 10,
      queryable_objective_id: 1,
      queryable_id: 1
    }
  },
  actions: {
    "blob_read": {
      action_description: "Read blob data",
      api: "GetBlob",
      endpoint: "/{account}/{container}/{blob}",
      feature_class: "blob_storage",
      feature_class_action_type: "Read",
      iam_permission: "Microsoft.Storage/storageAccounts/blobServices/containers/blobs/read",
      event_name: "BlobRead",
      stage: "Execution",
      action_id_int: 1
    }
  }
};

export interface ThreatModelData {
  metadata: {
    provider: string;
    service: string;
    service_name?: string;
    version: string;
    scf_version?: string;
    license?: string;
    source: string;
  };
  scorecard: Record<string, { score: string | number }>;
  feature_classes: Record<string, {
    order: number;
    name: string;
    class_relationship: string[] | Array<{ type: string; class: string }>;
    description: string;
    long_description?: string;
  }>;
  threats: Record<string, {
    feature_class: string;
    name: string;
    description: string;
    access?: Record<string, string | string[]>;
    hlgoal: string;
    mitre_attack: string;
    cvss: string;
    retired: string;
    cvss_severity: string;
    cvss_score: number;
  }>;
  control_objectives: Record<string, {
    description: string;
    scf: string;
  }>;
  controls: Record<string, {
    coso: string;
    nist_csf: string;
    objective: string;
    retired: string;
    assured_by?: string;
    depends_on?: string;
    description: string;
    testing: string;
    effort: string;
    mitigate: Array<{
      threat: string;
      impact: string;
      priority: number;
      max_dependency: null | string;
      priority_overall: number;
      cvss: string;
    }>;
    feature_class: string[];
    weighted_priority: string;
    weighted_priority_score: number;
    queryable_objective_id: number;
    queryable_id: number;
  }>;
  actions: Record<string, {
    action_description: string;
    api: string;
    endpoint: string;
    feature_class: string;
    feature_class_action_type: string;
    iam_permission: string;
    event_name: string;
    stage: string;
    action_id_int: number;
  }>;
}

export interface ProviderService {
  id: string;
  name: string;
  icon: string;
  services: Service[];
}

export interface Service {
  id: string;
  name: string;
  description: string;
  data: ThreatModelData;
}

const providers: ProviderService[] = [
  {
    id: "aws",
    name: "Amazon Web Services (AWS)",
    icon: "☁️",
    services: [
      {
        id: "S3",
        name: "Simple Storage Service (S3)",
        description: "Object storage service offering industry-leading scalability, data availability, security, and performance",
        data: mockThreatModelData
      }
    ]
  },
  {
    id: "azure",
    name: "Microsoft Azure",
    icon: "🔷",
    services: [
      {
        id: "Storage",
        name: "Azure Storage",
        description: "Microsoft's cloud storage solution for modern data storage scenarios",
        data: mockAzureData
      }
    ]
  }
];

export const getProviders = (): ProviderService[] => {
  return providers;
};

export const getProvider = (providerId: string): ProviderService | undefined => {
  return providers.find(p => p.id === providerId);
};

export const getService = (providerId: string, serviceId: string): Service | undefined => {
  const provider = getProvider(providerId);
  return provider?.services.find(s => s.id === serviceId);
};

export const getThreatModelData = (providerId: string, serviceId: string): ThreatModelData | null => {
  const service = getService(providerId, serviceId);
  if (!service) return null;
  
  return service.data || null;
};


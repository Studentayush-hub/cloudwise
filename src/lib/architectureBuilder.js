const CLOUD_MODELS = {
  IaaS: {
    name: "Virtual Machine Infrastructure",
    description:
      "Provides virtual machines, networking and infrastructure-level control.",
  },

  PaaS: {
    name: "Managed Application Platform",
    description:
      "Provides a managed platform for application deployment and execution.",
  },

  SaaS: {
    name: "Cloud Software Service",
    description:
      "Provides ready-to-use software managed by the cloud provider.",
  },
};

const DEPLOYMENT_TEMPLATES = {
  Public: {
    name: "Public Cloud",
    description:
      "Infrastructure hosted by a public cloud provider and shared securely across customers.",
    components: [
      {
        id: "public-cloud",
        name: "Public Cloud Environment",
        layer: "Cloud Infrastructure Layer",
        description: "Provider-managed cloud infrastructure.",
      },
      {
        id: "managed-services",
        name: "Managed Cloud Services",
        layer: "Service Layer",
        description: "Managed compute, networking and platform services.",
      },
    ],
  },

  Private: {
    name: "Private Cloud",
    description:
      "Dedicated cloud infrastructure operated for a single organisation.",
    components: [
      {
        id: "private-network",
        name: "Private Network",
        layer: "Network Layer",
        description: "Isolated networking for organisational workloads.",
      },
      {
        id: "private-cloud",
        name: "Dedicated Cloud Infrastructure",
        layer: "Cloud Infrastructure Layer",
        description: "Infrastructure dedicated to one organisation.",
      },
      {
        id: "private-access",
        name: "Private Access Gateway",
        layer: "Security Layer",
        description: "Controls access to private cloud resources.",
      },
    ],
  },

  Hybrid: {
    name: "Hybrid Cloud",
    description: "Combines private infrastructure with public cloud services.",
    components: [
      {
        id: "private-environment",
        name: "Private Cloud Environment",
        layer: "Private Infrastructure Layer",
        description: "Hosts workloads requiring dedicated infrastructure.",
      },
      {
        id: "hybrid-connection",
        name: "Secure Hybrid Connection",
        layer: "Connectivity Layer",
        description:
          "Connects private infrastructure with public cloud services.",
      },
      {
        id: "public-environment",
        name: "Public Cloud Environment",
        layer: "Public Infrastructure Layer",
        description: "Provides scalable public cloud resources.",
      },
    ],
  },

  Community: {
    name: "Community Cloud",
    description:
      "Infrastructure shared by organisations with common requirements.",
    components: [
      {
        id: "community-network",
        name: "Shared Community Network",
        layer: "Network Layer",
        description: "Connects participating organisations securely.",
      },
      {
        id: "shared-infrastructure",
        name: "Shared Cloud Infrastructure",
        layer: "Cloud Infrastructure Layer",
        description: "Cloud resources shared by approved community members.",
      },
      {
        id: "community-governance",
        name: "Shared Governance",
        layer: "Governance Layer",
        description: "Supports common policies and access requirements.",
      },
    ],
  },
};

export function generateArchitectureBlueprint(input = {}) {
  const {
    cloudModel = "PaaS",
    deploymentModel = "Public",
    applicationType = "web",
  } = input;

  if (!CLOUD_MODELS[cloudModel]) {
    throw new Error("Invalid cloud service model.");
  }

  if (!DEPLOYMENT_TEMPLATES[deploymentModel]) {
    throw new Error("Invalid deployment model.");
  }

  const commonComponents = [
    {
      id: "user",
      name: "End Users",
      layer: "User Layer",
      description: "Users access the application through the internet.",
    },
    {
      id: "dns",
      name: "DNS",
      layer: "Network Layer",
      description: "Directs users to the correct application endpoint.",
    },
    {
      id: "cdn",
      name: "Content Delivery Network",
      layer: "Network Layer",
      description: "Delivers cached content efficiently to users.",
    },
    {
      id: "security",
      name: "Web Application Firewall",
      layer: "Security Layer",
      description: "Helps protect the application from common web threats.",
    },
    {
      id: "loadbalancer",
      name: "Load Balancer",
      layer: "Network Layer",
      description: "Distributes incoming application traffic.",
    },
    {
      id: "compute",
      name: CLOUD_MODELS[cloudModel].name,
      layer: "Application Layer",
      description: CLOUD_MODELS[cloudModel].description,
    },
    {
      id: "database",
      name: "Managed Database",
      layer: "Database Layer",
      description: "Stores application data.",
    },
    {
      id: "storage",
      name: "Cloud Object Storage",
      layer: "Storage Layer",
      description: "Stores documents, images and application files.",
    },
    {
      id: "monitoring",
      name: "Cloud Monitoring",
      layer: "Monitoring Layer",
      description: "Tracks infrastructure health and performance.",
    },
    {
      id: "backup",
      name: "Backup Service",
      layer: "Recovery Layer",
      description: "Maintains backup copies for data recovery.",
    },
  ];

  const deploymentComponents = DEPLOYMENT_TEMPLATES[deploymentModel].components;

  const components = [...commonComponents, ...deploymentComponents];

  const connections = [
    { from: "user", to: "dns", type: "traffic" },
    { from: "dns", to: "cdn", type: "traffic" },
    { from: "cdn", to: "security", type: "traffic" },
    { from: "security", to: "loadbalancer", type: "traffic" },
    { from: "loadbalancer", to: "compute", type: "traffic" },
    { from: "compute", to: "database", type: "data" },
    { from: "compute", to: "storage", type: "data" },
    { from: "compute", to: "monitoring", type: "monitoring" },
    { from: "database", to: "backup", type: "data" },
  ];

  if (deploymentModel === "Public") {
    connections.push(
      { from: "compute", to: "public-cloud", type: "infrastructure" },
      { from: "public-cloud", to: "managed-services", type: "infrastructure" },
    );
  }

  if (deploymentModel === "Private") {
    connections.push(
      { from: "compute", to: "private-network", type: "infrastructure" },
      { from: "private-network", to: "private-cloud", type: "infrastructure" },
      { from: "private-cloud", to: "private-access", type: "security" },
    );
  }

  if (deploymentModel === "Hybrid") {
    connections.push(
      { from: "compute", to: "private-environment", type: "infrastructure" },
      {
        from: "private-environment",
        to: "hybrid-connection",
        type: "connectivity",
      },
      {
        from: "hybrid-connection",
        to: "public-environment",
        type: "connectivity",
      },
    );
  }

  if (deploymentModel === "Community") {
    connections.push(
      { from: "compute", to: "community-network", type: "infrastructure" },
      {
        from: "community-network",
        to: "shared-infrastructure",
        type: "infrastructure",
      },
      {
        from: "shared-infrastructure",
        to: "community-governance",
        type: "security",
      },
    );
  }

  const securityRecommendations = [
    "Use HTTPS to encrypt communication.",
    "Apply role-based access control.",
    "Enable database backups.",
    "Monitor application activity and errors.",
    "Keep application dependencies updated.",
  ];

  if (deploymentModel === "Private") {
    securityRecommendations.push(
      "Restrict access to dedicated private infrastructure.",
    );
  }

  if (deploymentModel === "Hybrid") {
    securityRecommendations.push(
      "Secure communication between private and public environments.",
    );
  }

  if (deploymentModel === "Community") {
    securityRecommendations.push(
      "Apply shared security and governance policies.",
    );
  }

  return {
    success: true,

    architecture: {
      cloudModel,
      deploymentModel,
      applicationType,
    },

    components,
    connections,
    securityRecommendations,

    summary: `A ${cloudModel} architecture using the ${deploymentModel} deployment model for a ${applicationType} application.`,

    deploymentDescription: DEPLOYMENT_TEMPLATES[deploymentModel].description,
  };
}

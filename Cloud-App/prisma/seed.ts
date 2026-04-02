import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.applicationOwner.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.application.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const adminPassword = await bcrypt.hash("admin123", 12);
  const userPassword = await bcrypt.hash("user123", 12);

  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@cloudcatalog.dev",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const user = await prisma.user.create({
    data: {
      name: "Regular User",
      email: "user@cloudcatalog.dev",
      password: userPassword,
      role: "USER",
    },
  });

  // Create applications
  const apps = [
    {
      name: "Amazon S3",
      description: "Scalable object storage service for any amount of data. Store and retrieve data from anywhere with industry-leading durability, availability, and performance.",
      category: "Storage",
      provider: "AWS",
      website: "https://aws.amazon.com/s3/",
      status: "ACTIVE",
    },
    {
      name: "Amazon EC2",
      description: "Secure and resizable compute capacity in the cloud. Launch virtual servers, configure security and networking, and manage storage.",
      category: "Compute",
      provider: "AWS",
      website: "https://aws.amazon.com/ec2/",
      status: "ACTIVE",
    },
    {
      name: "Azure Cosmos DB",
      description: "Fully managed NoSQL and relational database for modern app development with guaranteed single-digit millisecond response times.",
      category: "Database",
      provider: "Azure",
      website: "https://azure.microsoft.com/en-us/products/cosmos-db/",
      status: "ACTIVE",
    },
    {
      name: "Azure Kubernetes Service",
      description: "Deploy and manage containerized applications with a fully managed Kubernetes service. Simplify container orchestration at scale.",
      category: "Containers",
      provider: "Azure",
      website: "https://azure.microsoft.com/en-us/products/kubernetes-service/",
      status: "ACTIVE",
    },
    {
      name: "Google Cloud VPC",
      description: "Virtual Private Cloud provides networking for cloud-based resources and services that is global, scalable, and flexible.",
      category: "Networking",
      provider: "GCP",
      website: "https://cloud.google.com/vpc",
      status: "ACTIVE",
    },
    {
      name: "Google Cloud Armor",
      description: "DDoS defense and WAF service that helps protect applications and websites against denial of service and web attacks.",
      category: "Security",
      provider: "GCP",
      website: "https://cloud.google.com/armor",
      status: "ACTIVE",
    },
    {
      name: "AWS Lambda",
      description: "Run code without thinking about servers. Pay only for the compute time you consume — there's no charge when your code is not running.",
      category: "Compute",
      provider: "AWS",
      website: "https://aws.amazon.com/lambda/",
      status: "ACTIVE",
    },
    {
      name: "Google BigQuery",
      description: "A serverless, highly scalable, and cost-effective multi-cloud data warehouse designed for business agility.",
      category: "Analytics",
      provider: "GCP",
      website: "https://cloud.google.com/bigquery",
      status: "ACTIVE",
    },
  ];

  for (let i = 0; i < apps.length; i++) {
    const app = await prisma.application.create({ data: apps[i] });

    // First 4 owned by admin, last 4 by regular user
    await prisma.applicationOwner.create({
      data: {
        userId: i < 4 ? admin.id : user.id,
        applicationId: app.id,
      },
    });
  }

  console.log("Seed data created successfully!");
  console.log(`  Admin: admin@cloudcatalog.dev / admin123`);
  console.log(`  User:  user@cloudcatalog.dev / user123`);
  console.log(`  Applications: ${apps.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

---
description: Install on AWS
---

# Install on AWS

:::danger

The following AWS Marketplace Image is no longer available. We are working on updating the instructions.

:::

## 1. Use the AWS Marketplace Image

Squidex is available in the AWS Marketplace as a listing. To begin, click the **Deploy to AWS** button below.

[![Deploy on AWS](https://img.shields.io/badge/-Deploy%20to%20AWS-232F3E?style=for-the-badge\&logo=amazon-aws\&logoColor=ffffff)](https://aws.amazon.com/marketplace/pp/prodview-zvohj6i2bye7w)

## 2. Subscribe

Squidex is free, but you still need to subscribe to the Amazon Marketplace listing.

In the listing page, click **Continue to Subscribe** (1).

<div align="left">

![Subscribe to AWS marketplace listing](/assets/2023-05-02_11-45.png)

</div>

Read the EULA and accept the terms by clicking **Accept Terms** (2).

<div align="left">

![Accept terms to subscribe to the listing](/assets/2023-05-02_11-48.png)

</div>

Wait until AWS processes your subscription (3).

<div align="left">

![Subscription being processed by AWS](/assets/2023-05-02_11-49.png)

</div>

Once that is ready, click **Continue to Configuration** (1).

<div align="left">

![Continue to Configuration](/assets/2023-05-02_11-51.png)

</div>

## 3. Instance Configuration

Pick a **Delivery Method** (1), a **Software Version** (2) and a **Region** (3), then click **Continue to Launch** (4).

<div align="left">

![Choose a software configuration](/assets/2023-05-02_14-06.png)

</div>

This will take you to the configuration of the EC2 instance to be launched.

Pick the **EC2 Instance Type** (5). We recommend at least a **m5.large**.

<div align="left">

![Choose an instance type](/assets/2023-05-04_17-06.png)

</div>

Scroll down and select a **VPC** (6) and **Subnet** (7) from the pre-populated list. Next, select a **Security Group** (8) or click **Create New Based On Seller Settings** to automatically create one based on Squidex requirements.&#x20;

![Choose network configuration and security group](/assets/2023-05-04_17-10.png)

Finally, select a **Key Pair** (9) and click **Launch** (10).&#x20;

:::info

You must have an AWS Key Pair and selected here, otherwise you will not be able to login to the EC2 instance later.

:::

<div align="left">

![Select key pair and launch](/assets/2023-05-04_17-19.png)

</div>

Once the instance is launched, go to the **EC2 Console** (11).

![EC2 instance successfully deployed](/assets/2023-05-02_15-19.png)

## 4. Connect

Once the instance is ready, take its **Public IPv4** (1) and connect to it using SSH and the key pair you selected previously.

![Retrieve Public IP](/assets/2023-05-02_15-15.png)

```bash
ssh -i path/to/keypair.pem ubuntu@[PUBLIC IP]
```

Once you are logged in, run the setup command and follow the on-screen instructions.

```bash
/opt/squidex/setup-squidex.sh
```

You will be asked to enter the domain here. All other values are optional. The installation script will start _docker-compose,_ download all images and start them in the right order.

After you make sure the domain you configured is pointing to the public IP of your instance and that the DNS changes propagated, go to [https://your\_domain.com](https://your\_domain.com) and you should be ready to go.

For further help, go to [Configuration](https://docs.squidex.io/01-getting-started/installation/configuration).

## Troubleshooting

For other issues, it is likely that you have a configuration problem not related to hosting under Docker. Checkout the following documentation:

[configuration.md](../configuration.md)

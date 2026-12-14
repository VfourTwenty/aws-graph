# Global Accelerator

## How it works
- **2 static anycast IPs** → nearest edge → AWS backbone → your app
- Health checks, regional failover in **< 1 min**

## When to use
- **TCP / UDP** (gaming, IoT, VoIP)
- HTTP that needs **static IPs**

## vs CloudFront
- **No caching** – it proxies packets; CloudFront caches content

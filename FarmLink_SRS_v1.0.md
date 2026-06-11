

**FarmLink**

Farm-to-Door Ordering & Food Safety Traceability Platform

| Document Type | Software Requirements Specification (SRS) |
| :---- | :---- |
| **Version** | 1.0.0 |
| **Status** | final |
| **Date** | June 2026 |
| **Prepared by** | Product & Engineering Team |
| **Classification** | Confidential |

*This document is proprietary and confidential. Unauthorized distribution is prohibited.*

# **1\. Executive Summary**

FarmLink is a digital platform that eliminates the friction between consumers and local farms by enabling direct ordering of fresh produce with end-to-end food safety traceability. The platform addresses three systemic problems in the current food supply chain: opacity in food origins, reliance on physical markets for fresh produce, and the inability to trace food-related incidents back to their source.

This document defines the software requirements, system architecture, functional specifications, and non-functional constraints for the FarmLink platform — encompassing a consumer-facing mobile and web application, a farmer-facing dashboard, and a backend traceability engine.

# **2\. Product Overview**

## **2.1 Vision Statement**

To build the most trusted farm-to-door food ecosystem in West Africa — where every consumer knows exactly where their food comes from, and every farmer has a direct, fair channel to reach their customers.

## **2.2 Target Users**

### **2.2.1 Consumers**

* Urban and peri-urban households who purchase fresh produce regularly

* Health-conscious individuals seeking verified organic or pesticide-free produce

* Restaurants, caterers, and food businesses requiring traceable bulk supply

### **2.2.2 Farmers & Producers**

* Small-to-medium scale farms with weekly or seasonal harvests

* Cooperatives and farmer groups seeking aggregated market access

* Farms seeking food safety certification compliance tools

### **2.2.3 Platform Administrators**

* FarmLink operations team managing farm verification and dispute resolution

* Food safety auditors reviewing trace records and compliance reports

## **2.3 Key Value Propositions**

| Stakeholder | Problem Solved | Value Delivered |
| :---- | :---- | :---- |
| Consumer | No visibility into food origins or safety | Full traceability from farm to door; QR-scannable trace records |
| Consumer | Inconvenience of market trips | Direct ordering with scheduled home delivery |
| Farmer | Middlemen cutting profit margins | Direct sales channel; higher revenue per unit |
| Farmer | Irregular demand and cash flow | Subscription orders and demand forecasting tools |
| Regulator | Inability to trace food safety incidents | Immutable trace logs and audit-ready reports |

## **2.4 Assumptions & Constraints**

* Initial launch will target Ghana (Greater Accra, Ashanti, Eastern regions) before expanding across West Africa

* Farmers are assumed to have basic smartphone access or can be onboarded via USSD/feature phone fallback

* Delivery logistics will be handled by third-party courier partners via API integration in Phase 1

* Food safety traceability will use QR codes linked to blockchain-anchored records in Phase 2

# **3\. System Architecture**

## **3.1 Architecture Overview**

FarmLink follows a microservices architecture deployed on cloud infrastructure (AWS). The system is composed of five core services that communicate via REST APIs and an internal message queue for asynchronous events.

## **3.2 Core Services**

| Service | Responsibility | Technology Stack |
| :---- | :---- | :---- |
| Auth Service | User registration, login, JWT issuance, role-based access | Node.js, PostgreSQL, |
| Farm Service | Farm profiles, produce listings, inventory management | Node.js, PostgreSQL |
| Order Service | Cart, checkout, order lifecycle, payment integration | Node.js, PostgreSQL, pastack API |
| Trace Service | Harvest records, chain-of-custody events, QR generation | Node.js, PostgreSQL, AWS S3 |
| Delivery Service | Delivery scheduling, courier dispatch, real-time tracking | Node.js, Google Maps API |
| Notification Service | Push, SMS, and email notifications for order events | Node.js, Firebase, hubtel, SendGrid |

## **3.3 Client Applications**

### **3.3.1 Consumer App (Mobile — iOS & Android) (future update not now)**

* Built with React Native for cross-platform compatibility

* Offline-capable product browsing with local caching

* QR code scanner integrated for traceability lookup

* Push notification support for order status updates

### **3.3.2 Consumer Web App**

* Built with Next.js (React) for SEO and performance

* Fully responsive — optimised for mobile browsers

* Shared component library with mobile app via design system

### **3.3.3 Farmer Dashboard (Web)**

* React-based dashboard for farm management

* Harvest logging, inventory updates, order management

* Analytics: revenue trends, top products, demand forecasting

* USSD-based fallback interface for low-connectivity regions

### **3.3.4 Admin Portal (Web)**

* Farm verification workflow with document upload and review

* Dispute resolution queue and customer support tools

* Platform-wide analytics and compliance reporting

## **3.4 Data Storage**

| Data Type | Storage Solution | Rationale |
| :---- | :---- | :---- |
| User & farm profiles | PostgreSQL (RDS) | Relational integrity, ACID compliance |
| Produce listings & orders | PostgreSQL (RDS) | Transactional consistency required |
| Trace records (immutable) | PostgreSQL \+ AWS S3 archive | Audit compliance; append-only schema |
| Session tokens | Redis (ElastiCache) | Low-latency auth lookups |
| Media (farm photos, docs) | AWS S3 \+ CloudFront CDN | Scalable, geo-distributed delivery |
| QR code assets | AWS S3 | Generated on harvest log creation |

# **4\. Functional Requirements**

## **4.1 Authentication & Accounts**

| ID | Requirement | Priority |
| :---- | :---- | :---- |
| AUTH-01 | Users shall register via email/phone number with OTP verification | Must Have |
| AUTH-02 | Users shall log in via email/password or Google OAuth 2.0 | Must Have |
| AUTH-03 | The system shall support three roles: Consumer, Farmer, Admin | Must Have |
| AUTH-04 | JWT tokens shall expire after 24 hours; refresh tokens valid for 30 days | Must Have |
| AUTH-05 | Farmers shall complete a KYC-lite verification before listing produce | Must Have |
| AUTH-06 | Users shall be able to enable two-factor authentication (2FA) | Should Have |

## **4.2 Farm & Produce Management**

| ID | Requirement | Priority |
| :---- | :---- | :---- |
| FARM-01 | Farmers shall create and manage a public farm profile with location, photos, and certifications | Must Have |
| FARM-02 | Farmers shall create produce listings with name, description, unit price, available quantity, and harvest date | Must Have |
| FARM-03 | The system shall allow farmers to set product availability windows (e.g. available Mon–Fri) | Must Have |
| FARM-04 | Farmers shall be able to manage inventory in real time and mark items out of stock | Must Have |
| FARM-05 | The system shall support bulk produce categories: vegetables, fruits, grains, legumes, dairy, poultry | Must Have |
| FARM-06 | Farms shall display an aggregate rating and verified review count | Should Have |
| FARM-07 | Farmers shall receive AI-generated demand forecasts based on historical order data | Could Have |

## **4.3 Consumer Ordering**

| ID | Requirement | Priority |
| :---- | :---- | :---- |
| ORD-01 | Consumers shall browse farms and produce listings filtered by location, category, price, and availability | Must Have |
| ORD-02 | Consumers shall add items from multiple farms to a single cart (multi-farm orders) | Must Have |
| ORD-03 | The system shall display estimated delivery dates and fees before checkout | Must Have |
| ORD-04 | Consumers shall checkout via mobile money (MTN MoMo, Vodafone Cash), card, or pay-on-delivery | Must Have |
| ORD-05 | Consumers shall receive real-time order status updates (confirmed, packed, dispatched, delivered) | Must Have |
| ORD-06 | Consumers shall be able to set up recurring weekly or bi-weekly orders from favourite farms | Should Have |
| ORD-07 | The system shall support order cancellation up to 2 hours before dispatch | Must Have |
| ORD-08 | Consumers shall receive a digital receipt with itemised breakdown and traceability summary | Must Have |

## **4.4 Food Safety Traceability**

| ID | Requirement | Priority |
| :---- | :---- | :---- |
| TRACE-01 | Farmers shall log each harvest with date, batch ID, field/plot, inputs used, and responsible worker | Must Have |
| TRACE-02 | The system shall generate a unique QR code for each harvest batch | Must Have |
| TRACE-03 | Each delivered order item shall be linked to its source harvest batch record | Must Have |
| TRACE-04 | Consumers shall scan a QR code on packaging to view the full provenance record | Must Have |
| TRACE-05 | The trace record shall include: farm name, harvest date, transport log, handling temperature, and delivery timestamp | Must Have |
| TRACE-06 | Trace records shall be immutable once created; amendments require admin approval and are logged as separate entries | Must Have |
| TRACE-07 | Admins shall generate a food incident report tracing all affected batches within 4 hours | Should Have |
| TRACE-08 | The system shall anchor daily trace record hashes to a public blockchain for tamper evidence (Phase 2\) | Could Have |

## **4.5 Delivery & Logistics**

| ID | Requirement | Priority |
| :---- | :---- | :---- |
| DEL-01 | Consumers shall select a preferred delivery window during checkout | Must Have |
| DEL-02 | The system shall dispatch orders to an integrated courier API (Phase 1: Fulfilment partner TBD) | Must Have |
| DEL-03 | Consumers shall track their delivery on a live map view | Should Have |
| DEL-04 | Delivery agents shall confirm delivery with a photo and digital signature from the consumer | Must Have |
| DEL-05 | Failed deliveries shall trigger an automatic re-scheduling workflow | Must Have |

# **5\. Non-Functional Requirements**

## **5.1 Performance**

* API response time: 95th percentile under 400ms for standard endpoints

* Page load time: under 3 seconds on a 3G connection for the consumer app

* The platform shall support 10,000 concurrent users at launch, scaling to 100,000 within 18 months

* Order checkout shall complete end-to-end in under 8 seconds including payment processing

## **5.2 Availability & Reliability**

* Target SLA: 99.9% uptime (excluding scheduled maintenance windows)

* Scheduled maintenance windows: Sundays 02:00–04:00 WAT

* Automatic failover to standby database within 30 seconds of primary failure

* All payment transactions shall be idempotent to prevent duplicate charges

## **5.3 Security**

* All data in transit encrypted via TLS 1.3

* All data at rest encrypted via AES-256

* PII data (names, phone numbers, addresses) stored in isolated, access-controlled schemas

* Payment card data shall never be stored on FarmLink servers — Stripe handles all PCI DSS compliance

* API endpoints protected via rate limiting: 100 requests/minute per authenticated user

* Security penetration testing conducted quarterly by third-party auditors

## **5.4 Scalability**

* Microservices deployed on AWS ECS with auto-scaling policies tied to CPU and request metrics

* Database reads distributed via read replicas; writes via primary instance

* CDN caching for all static assets and farm media with 24-hour TTL

## **5.5 Accessibility & Localisation**

* Consumer app shall conform to WCAG 2.1 Level AA accessibility standards

* Platform shall support English and Twi at launch; Hausa and French in Phase 2

* Currency displayed in GHS at launch; multi-currency support in Phase 2

* Date and time displayed in West Africa Time (WAT, UTC+1)

# **6\. Core Data Model**

The following entities form the backbone of the FarmLink data schema. Relationships are simplified for clarity; full ERD is maintained in the engineering repository.

## **6.1 Key Entities**

| Entity | Key Attributes | Relationships |
| :---- | :---- | :---- |
| User | id, name, phone, email, role, verified\_at | Has many Orders; optionally has one Farm |
| Farm | id, user\_id, name, location, bio, rating, verified | Belongs to User; has many Listings |
| Listing | id, farm\_id, name, category, price, unit, quantity, harvest\_date | Belongs to Farm; has many OrderItems; has many TraceBatches |
| Order | id, consumer\_id, status, total\_amount, delivery\_address, delivery\_window | Belongs to User; has many OrderItems |
| OrderItem | id, order\_id, listing\_id, quantity, unit\_price, batch\_id | Belongs to Order and Listing; linked to TraceBatch |
| TraceBatch | id, listing\_id, farm\_id, harvest\_date, plot\_id, inputs\_used, qr\_code\_url | Belongs to Listing and Farm; linked to OrderItems |
| TraceEvent | id, batch\_id, event\_type, timestamp, actor\_id, notes | Belongs to TraceBatch; append-only |
| Delivery | id, order\_id, courier\_id, status, dispatched\_at, delivered\_at, photo\_url | Belongs to Order |

# **7\. API Overview**

FarmLink exposes a RESTful API versioned under /api/v1/. All endpoints require an Authorization: Bearer \<token\> header except where marked public. Responses are JSON. Errors follow RFC 7807 Problem Details format.

## **7.1 Core Endpoint Groups**

| Group | Base Path | Key Endpoints |
| :---- | :---- | :---- |
| Authentication | /api/v1/auth | POST /register, POST /login, POST /refresh, POST /logout |
| Farms | /api/v1/farms | GET /farms (public), GET /farms/:id (public), POST /farms, PATCH /farms/:id, GET /farms/:id/listings |
| Listings | /api/v1/listings | GET /listings (public, filterable), POST /listings, PATCH /listings/:id, DELETE /listings/:id |
| Orders | /api/v1/orders | POST /orders, GET /orders/:id, PATCH /orders/:id/cancel, GET /orders (consumer history) |
| Traceability | /api/v1/trace | POST /trace/batches, GET /trace/batches/:id (public), POST /trace/events, GET /trace/qr/:batch\_id |
| Delivery | /api/v1/delivery | GET /delivery/:order\_id, PATCH /delivery/:id/status, GET /delivery/:id/track |
| Admin | /api/v1/admin | GET /admin/farms/pending, POST /admin/farms/:id/verify, GET /admin/trace/report |

# **8\. Third-Party Integrations**

| Integration | Provider | Purpose | Phase |
| :---- | :---- | :---- | :---- |
| Mobile Money | MTN MoMo API, Vodafone Cash API | Consumer payment processing | Phase 1 |
| Card Payments | Stripe | Card payment processing and PCI compliance | Phase 1 |
| SMS Notifications | Twilio | Order confirmation, OTP delivery | Phase 1 |
| Email | SendGrid | Transactional emails, receipts | Phase 1 |
| Push Notifications | Firebase Cloud Messaging (FCM) | Real-time order and delivery alerts | Phase 1 |
| Maps & Routing | Google Maps Platform | Farm location display, delivery routing | Phase 1 |
| Courier Dispatch | Partner API (TBD) | Delivery pickup and tracking | Phase 1 |
| Blockchain Anchoring | Ethereum / Polygon | Tamper-evident trace record hashing | Phase 2 |
| USSD Gateway | Africa's Talking | Feature phone access for rural farmers | Phase 2 |

# **9\. Phased Delivery Roadmap**

## **Phase 1 — Core Platform (Months 1–6)**

* Consumer and farmer registration, login, and KYC-lite verification

* Farm profiles, produce listings, and inventory management

* Consumer ordering flow with mobile money and card payment

* Basic harvest logging and QR-based traceability (batch level)

* Delivery scheduling and courier dispatch via partner API

* Push/SMS/email order notifications

* Admin portal for farm verification and order oversight

## **Phase 2 — Traceability & Scale (Months 7–12)**

* Blockchain-anchored trace records for tamper evidence

* Full chain-of-custody events (harvest → packing → transit → delivery)

* Food incident reporting and batch recall tooling for admins

* Farmer analytics dashboard with demand forecasting

* USSD-based farmer interface for low-connectivity regions

* Recurring subscription orders for consumers

* Twi and French localisation

## **Phase 3 — Ecosystem Expansion (Months 13–24)**

* Multi-country expansion: Nigeria, Côte d'Ivoire, Senegal

* B2B portal for restaurants and institutional buyers

* Integrated cold-chain monitoring with IoT temperature sensors

* FarmLink certification badge for farms meeting safety benchmarks

* Open traceability API for third-party food safety platforms

# **10\. Risks & Mitigations**

| Risk | Likelihood | Impact | Mitigation Strategy |
| :---- | :---- | :---- | :---- |
| Low smartphone penetration among rural farmers | High | High | USSD fallback interface in Phase 2; onboarding agents in rural areas |
| Unreliable internet connectivity in delivery areas | High | Medium | Offline-capable app with sync-on-reconnect; SMS-based order confirmations |
| Courier partner reliability and coverage gaps | Medium | High | Multi-partner logistics strategy; self-delivery option for nearby farms |
| Data privacy breaches or PII exposure | Low | High | Encryption at rest/transit; regular pen testing; isolated PII schema |
| Regulatory scrutiny on food safety claims | Medium | High | Legal review of trace record language; avoid absolute safety guarantees |
| Farmer trust and adoption barriers | High | High | In-person onboarding support; zero-fee model for first 6 months |
| Payment fraud or mobile money chargebacks | Medium | Medium | Idempotent transactions; fraud scoring via Stripe Radar; escrow model |

# **11\. Glossary**

| Term | Definition |
| :---- | :---- |
| Batch | A discrete harvest event with a unique ID, linking a quantity of produce to a specific farm, date, and plot |
| Chain of Custody | The sequential log of every entity that handled a food item from harvest to consumer delivery |
| KYC-lite | A simplified identity verification process requiring name, phone, and farm location — not full financial KYC |
| QR Code | A machine-readable code embedded on packaging that links to the digital trace record for that batch |
| Trace Record | An immutable digital document capturing all traceability events for a given harvest batch |
| USSD | Unstructured Supplementary Service Data — a text-based protocol that works on any mobile phone without internet |
| WAT | West Africa Time — UTC+1, the primary timezone for FarmLink operations |
| SLA | Service Level Agreement — the defined uptime and performance guarantees between FarmLink and its users |

# **12\. Document History**

| Version | Date | Author | Changes |
| :---- | :---- | :---- | :---- |
| 1.0.0 | June 2026 | Product Team | Initial draft — full SRS for internal review |

For questions or feedback on this specification, contact the FarmLink Product Team.
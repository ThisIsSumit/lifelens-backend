# API Contract (v1)

Base URL: `/api/v1`

Response format:
- Success: `{ success: true, data, meta?, message? }`
- Error: `{ success: false, error: { code, message, details? } }`

| Method | Path | Auth | Request (summary) | Response (summary) |
|---|---|---|---|---|
| POST | /auth/signup | Public | fullName, email, password, role? | user + tokens |
| POST | /auth/login | Public | email, password | user + tokens |
| POST | /auth/refresh-token | Public | refreshToken | rotated tokens |
| POST | /auth/logout | Any | refreshToken? | logout ack |
| POST | /auth/forgot-password | Public | email | generic ack |
| POST | /auth/reset-password | Public | token, password | reset ack |
| POST | /auth/verify-email | Public | token | verify ack |
| POST | /auth/verify-phone | Public | otp | verify ack |
| GET | /users/me | Any | - | current user |
| PATCH | /users/me | Any | fullName, phone, location | updated user |
| POST | /users/me/avatar | Any | multipart file | avatar URL |
| DELETE | /users/me | Any | - | soft-delete ack |
| GET | /users/:id/public | Any | - | public profile |
| GET | /medical-profile/me | Any | - | medical profile |
| PUT | /medical-profile/me | Any | profile payload | upserted profile |
| POST | /responders/apply | Any | - | responder profile |
| POST | /responders/certifications | Responder/Admin | file/url + type | profile |
| POST | /responders/identity-docs | Responder/Admin | file/url + type | profile |
| POST | /responders/ethics-agreement | Responder/Admin | - | profile |
| GET | /responders/me/status | Responder/Admin | - | profile |
| GET | /responders/nearby | Any | lat,lng,radiusKm | nearby responders |
| PATCH | /responders/me/availability | Responder/Admin | availability | profile |
| POST | /emergencies | User/Admin | type,severity,lat,lng,address | emergency |
| GET | /emergencies/:id | Any | - | emergency detail |
| GET | /emergencies/me | Any | status? | own/assigned list |
| POST | /emergencies/:id/broadcast | Responder/Admin | - | broadcast result |
| POST | /emergencies/:id/accept | Responder/Admin | - | accepted emergency |
| POST | /emergencies/:id/reject | Responder/Admin | - | reject ack |
| PATCH | /emergencies/:id/status | Any | status,note | updated emergency |
| POST | /emergencies/:id/location | Any | lat,lng,etaMinutes | tracking update |
| POST | /emergencies/:id/rating | User/Admin | score,note | rating saved |
| POST | /emergencies/:id/treatment-log | Responder/Admin | notes | treatment log saved |
| GET | /chats | Any | - | chat list |
| POST | /chats | Any | withUserId, relatedEmergencyId? | get-or-create chat |
| GET | /chats/:chatId | Any | - | chat detail |
| GET | /chats/:chatId/messages | Any | cursor,limit | paginated messages |
| POST | /chats/:chatId/messages | Any | text,attachments? | message |
| POST | /chats/:chatId/read | Any | - | read ack |
| DELETE | /messages/:messageId | Any | - | soft delete ack |
| GET | /messages/search | Any | q | matched messages |
| GET | /community/feed | Any | - | feed items |
| GET | /community/responders/top | Any | - | top responders |
| POST | /community/follow/:userId | Any | - | follow ack |
| DELETE | /community/follow/:userId | Any | - | unfollow ack |
| GET | /community/followers/:userId | Any | - | follower list |
| GET | /community/following/:userId | Any | - | following list |
| GET | /notifications | Any | - | notifications |
| POST | /notifications/register-token | Any | token, platform | token saved |
| POST | /notifications/unregister-token | Any | token | token disabled |
| PATCH | /notifications/:id/read | Any | - | read ack |
| PATCH | /notifications/read-all | Any | - | read-all ack |
| GET | /earnings/me/summary | Responder/Admin | - | earnings summary |
| GET | /earnings/me/ledger | Responder/Admin | - | ledger list |
| GET | /rewards/me | Responder/Admin | - | points/amount summary |
| POST | /referrals/apply-code | Any | code | referral applied |
| GET | /referrals/me | Any | - | referral history |
| POST | /referrals/invite | Any | - | invite code |
| GET | /aed/nearby | Any | lat,lng,radiusKm | AED candidates |
| GET | /geo/reverse-geocode | Any | lat,lng | reverse geocode |
| GET | /geo/distance-matrix | Any | origin,destination | distance matrix |
| GET | /admin/responders/pending | Admin | - | pending responders |
| PATCH | /admin/responders/:id/approve | Admin | - | approved profile |
| PATCH | /admin/responders/:id/reject | Admin | reason? | rejected profile |
| GET | /admin/metrics | Admin | - | aggregate metrics |
| GET | /admin/emergencies | Admin | - | emergency list |

# cloud-app-backend API Reference

## User Registration

**Endpoint:** `user/register`  
**Version:** 1.0

Registers a new user in the SipNShare system. This function validates the uniqueness of the username and enforces character length constraints on credentials before creating a user document in the database with default profile settings.

---

## Endpoint Details

- **URL:** `user/register`
- **Method:** `POST`
- **Auth Level:** `Anonymous` (No API key required)

---

## Request

### Headers
| Key | Value |
| :--- | :--- |
| `Content-Type` | `application/json` |

### Body Parameters
The request body must be a JSON object containing the following fields:

| Field | Type | Required | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | 5 - 12 characters | Unique identifier for the user. |
| `password` | string | **Yes** | 8 - 12 characters | User password. |

### Example Request
```json
{
  "username": "LuffyKing",
  "password": "PirateKing1"
}
```

## Responses
This API returns HTTP 200 for all logic flows (success and validation errors) and relies on the result boolean in the response body to indicate success. HTTP 500 is returned only for unhandled server exceptions.

1. Successful Registration
Returns when the username is unique and meets all validation criteria.
- Status Code: `200 OK`
- Content-Type: `application/json`

**Response Body:**

```JSON
{
  "result": true,
  "msg": "OK",
  "body": {
    "username": "LuffyKing",
    "password": "PirateKing1",
    "displayName": "LuffyKing",
    "bio": "Hey! I am new to SipNShare!",
    "avatarURL": "[https://static.wikia.nocookie.net/onepiece/images/6/6d/Monkey_D._Luffy_Anime_Post_Timeskip_Infobox.png/revision/latest?cb=20240306200817](https://static.wikia.nocookie.net/onepiece/images/6/6d/Monkey_D._Luffy_Anime_Post_Timeskip_Infobox.png/revision/latest?cb=20240306200817)",
    "createdAt": "12/13/2023, 10:30:00"
  }
}
```

**I SHOULD REALLY ENCRYPT THAT PASSWORD!!!**

2. Validation Errors

Return values when inputs violate length constraints or the username is taken.

Scenario: Username Already Exists
```JSON
{
  "result": false,
  "msg": "Username already exists"
}
```
Scenario: Invalid Username Length
Occurs if `username` is < 5 or > 12 characters.

```JSON
{
  "result": false,
  "msg": "Username less than 5 characters or more than 12 characters"
}
```

Scenario: Invalid Password Length
Occurs if `password` is < 8 or > 12 characters.

```JSON
{
  "result": false,
  "msg": "Password less than 8 characters or more than 12 characters"
}
```

3. Generic Logic Error
Returns if the username is valid, but the database creation step fails within the else block of the logic flow.

```JSON
{
  "result": false,
  "msg": "Regitration Error"
}
```

4. Server Error
Returns when an unhandled exception occurs (e.g., database connection failure).

Status Code: `500 Internal Server Error`

**Response Body:**

```JSON
{
  "result": false,
  "msg": "<Exception string details>"
}
```

# User Login
 
**Endpoint:** `user/login`  
**Version:** 1.0

## Overview
Authenticates an existing user. This function queries the database for a record matching the provided username and password. If a single exact match is found, the user's full profile information is returned.

---

## Endpoint Details

- **URL:** `user/login`
- **Method:** `POST`
- **Auth Level:** `Anonymous` (No API key required)

---

## Request

### Headers
| Key | Value |
| :--- | :--- |
| `Content-Type` | `application/json` |

### Body Parameters
The request body must be a JSON object containing the credentials to verify:

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | The username to authenticate. |
| `password` | string | **Yes** | The password associated with the account. |

### Example Request
```json
{
  "username": "LuffyKing",
  "password": "PirateKing1"
}
```

## Responses
This API returns HTTP 200 for both successful logins and failed authentication attempts. The result boolean in the response body indicates the outcome. HTTP 500 is reserved for server-side exceptions.

1. Successful Login
Returns when the username and password match exactly one record in the database.

Status Code: 200 OK

Content-Type: application/json

**Response Body:** The body object contains the full user record retrieved from the database.

```JSON

{
  "result": true,
  "msg": "OK",
  "body": {
    "id": "unique-db-id-123",
    "username": "LuffyKing",
    "password": "PirateKing1",
    "displayName": "LuffyKing",
    "bio": "Hey! I am new to SipNShare!",
    "avatarURL": "[https://static.wikia.nocookie.net/onepiece/images/6/6d/Monkey_D._Luffy_Anime_Post_Timeskip_Infobox.png/revision/latest?cb=20240306200817](https://static.wikia.nocookie.net/onepiece/images/6/6d/Monkey_D._Luffy_Anime_Post_Timeskip_Infobox.png/revision/latest?cb=20240306200817)",
    "createdAt": "12/13/2023, 10:30:00"
  }
}
```

2. Authentication Failure
Returns when no matching user is found, or if the password does not match the username provided.

Status Code: 200 OK

**Response Body:**

```JSON

{
  "result": false,
  "msg": "Username or password incorrect"
}
```

3. Server Error
Returns when an unhandled exception occurs (e.g., database connection failure).

Status Code: 500 Internal Server Error

**Response Body:**

```JSON

{
  "result": false,
  "msg": "<Exception string details>"
}
```

Here is the API reference documentation for the `user/update` function.

# Updating User Profiles

**Endpoint:** `/user/update`  
**Version:** 1.0

## Overview
Updates the profile information for an existing user. This endpoint allows for partial updates; only the fields provided in the request body (that meet the length criteria) will be updated in the database.

---

## Endpoint Details

- **URL:** `/user/update`
- **Method:** `PUT`
- **Auth Level:** `Anonymous` (No API key required)

---

## Request

### Headers
| Key | Value |
| :--- | :--- |
| `Content-Type` | `application/json` |

### Body Parameters
The request body must be a JSON object. The `username` is required to identify the account, while other fields are optional.

| Field | Type | Required | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | Must exist in DB | The identifier of the user to update. |
| `displayName` | string | No | > 0 characters | New display name. Ignored if omitted or empty. |
| `bio` | string | No | > 0 characters | New biography text. Ignored if omitted or empty. |
| `avatar` | string | No | > 0 characters | New avatar URL. Ignored if omitted or empty. |

> **Note:** Fields sent as `null` or empty strings `""` will be ignored and will not overwrite existing data.

### Example Request
*In this example, the user updates their bio and avatar, but keeps their existing display name.*
```json
{
  "username": "LuffyKing",
  "bio": "I found the One Piece!",
  "avatar": "[https://new-image-url.com/gear5.png](https://new-image-url.com/gear5.png)"
}
```
## Responses

This API returns **HTTP 200** for logic flows (success or user not found). The `result` boolean indicates the outcome. **HTTP 500** is reserved for server-side exceptions.

### 1\. Successful Update

Returns when the user is found and the provided fields are successfully merged and saved to the database.

  - **Status Code:** `200 OK`
  - **Content-Type:** `application/json`

**Response Body:**

```json
{
  "result": true,
  "msg": "OK"
}
```

### 2\. User Not Found

Returns if the `username` provided does not match any existing user record.

  - **Status Code:** `200 OK`

**Response Body:**

```json
{
  "result": false,
  "msg": "User does not exist"
}
```

### 3\. Server Error

Returns when an unhandled exception occurs (e.g., database connection failure).

  - **Status Code:** `500 Internal Server Error`

**Response Body:**

```json
{
  "result": false,
  "msg": "<Exception string details>"
}
```

# Creating Posts

**Endpoint:** `post/create`  
**Version:** 1.0

## Overview
Allows an existing user to create a new text post. This function performs several validation steps including character count, word count, and language detection (via an external translation service). It also verifies that the `username` corresponds to an existing user account before saving the post to the database.

> **Note:** This endpoint currently supports text-only posts and does not yet handle media JSON.

---

## Endpoint Details

- **URL:** `/post/create`
- **Method:** `POST`
- **Auth Level:** `Anonymous` (No API key required)

---

## Request

### Headers
| Key | Value |
| :--- | :--- |
| `Content-Type` | `application/json` |

### Body Parameters
The request body must be a JSON object containing the post content and author:

| Field | Type | Required | Constraints | Description |
| :--- | :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | Must exist in DB | The identifier of the user creating the post. |
| `text` | string | **Yes** | See below | The main content of the post. |

### Text Constraints
1.  **Character Length:** Must be at least **20** characters and less than **50,000** characters.
2.  **Word Count:** Must be less than **1,000** words (split by whitespace).
3.  **Language:** Must be a supported language (validated by the backend translation service).

### Example Request
```json
{
  "username": "LuffyKing",
  "text": "I'm going to become the King of the Pirates! Does anyone know where the best meat is in this town?"
}
```

-----

## Responses

This API returns **HTTP 200** for all logic flows. The `result` boolean indicates success or failure. **HTTP 500** is returned only for unhandled exceptions.

### 1\. Successful Creation

Returns when the user exists, the text meets all length requirements, and the language is supported.

  - **Status Code:** `200 OK`
  - **Content-Type:** `application/json`

**Response Body:**

```json
{
  "result": true,
  "msg": "OK"
}
```

### 2\. Validation Errors (Content)

Returns when the `text` field violates specific constraints.

#### Scenario: Character Limit Violation

*Occurs if text is \< 20 chars or \>= 50,000 chars.*

```json
{
  "result": false,
  "msg": "Post less than 20 characters or more than 50000 characters"
}
```

#### Scenario: Word Limit Violation

*Occurs if text has \>= 1000 words.*

```json
{
  "result": false,
  "msg": "Post over the word limit (1000)"
}
```

#### Scenario: Unsupported Language

*Occurs if the translation service cannot process the detected language.*

```json
{
  "result": false,
  "msg": "Unsupported language"
}
```

### 3\. Logic Errors (User)

Returns if the validations pass, but the `username` provided does not match any existing user record.

```json
{
  "result": false,
  "msg": "Player does not exist"
}
```

### 4\. Server Error

Returns when an unhandled exception occurs (e.g., translation service failure or database connection issue).

  - **Status Code:** `500 Internal Server Error`

**Response Body:**

```json
{
  "result": false,
  "msg": "<Exception string details>"
}
```

# Content Interaction API Reference (Likes)


**Version:** 1.0

## Overview
These endpoints allow users to "upvote" or "like" content. There are distinct endpoints for liking posts and comments, but they share the same validation logic. You must provide exactly one target ID (either a post ID or a comment ID); providing both or neither will result in an error.

---

## 1. Like Post

**Endpoint:** `post/like`  
**Method:** `POST`  
**Auth Level:** `Anonymous`

### Request

**Headers**
| Key | Value |
| :--- | :--- |
| `Content-Type` | `application/json` |

**Body Parameters**
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | The identifier of the user performing the like. |
| `postToLike` | string | **Yes** | The unique ID of the post to upvote. |
| `commentToLike` | null | **No** | **Must be null or omitted.** |

**Example Request**
```json
{
  "username": "LuffyKing",
  "postToLike": "post-id-uuid-1234"
}
```

## 2\. Like Comment

**Endpoint:** `comment/like`  
**Method:** `POST`  
**Auth Level:** `Anonymous`

### Request

**Headers**
| Key | Value |
| :--- | :--- |
| `Content-Type` | `application/json` |

**Body Parameters**
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | The identifier of the user performing the like. |
| `commentToLike` | string | **Yes** | The unique ID of the comment to upvote. |
| `postToLike` | null | **No** | **Must be null or omitted.** |

**Example Request**

```json
{
  "username": "LuffyKing",
  "commentToLike": "comment-id-uuid-5678"
}
```

-----

## Responses (Shared)

Both endpoints share the same response structure and error handling logic.

### 1\. Success

Returns when the user exists and exactly one valid target ID was provided.

  - **Status Code:** `200 OK`
  - **Content-Type:** `application/json`

<!-- end list -->

```json
{
  "result": true,
  "msg": "OK"
}
```

### 2\. Validation Errors

#### Invalid Like Subject

Returns if the request body is malformed:

1.  Both `postToLike` AND `commentToLike` are provided (non-null).
2.  Neither `postToLike` NOR `commentToLike` are provided (both null).

<!-- end list -->

```json
{
  "result": false,
  "msg": "Invalid like subject"
}
```

#### User Not Found

Returns if the `username` provided does not match any existing user record.

```json
{
  "result": false,
  "msg": "Player does not exist"
}
```

### 3\. Server Error

Returns when an unhandled exception occurs (e.g., database connection failure).

  - **Status Code:** `500 Internal Server Error`

<!-- end list -->

```json
{
  "result": false,
  "msg": "<Exception string details>"
}
```

# Comments & Replies

**Version:** 1.0

## Overview
These endpoints allow users to add comments to a post or reply to existing comments. Both actions pass through the same validation pipeline, which checks character limits, word counts, and language support before saving to the database.



---

## 1. Create Post Comment

**Endpoint:** `post/comment`  
**Method:** `POST`  
**Auth Level:** `Anonymous`

Used when a user creates a top-level comment directly on a post.

---

## 2. Reply to Comment

**Endpoint:** `comment/reply`  
**Method:** `POST`  
**Auth Level:** `Anonymous`

Used when a user is replying to a specific existing comment.

---

## Request (Shared)

**Headers**
| Key | Value |
| :--- | :--- |
| `Content-Type` | `application/json` |

**Body Parameters**
Both endpoints expect the same JSON structure.

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | The identifier of the user commenting. |
| `text` | string | **Yes** | The content of the comment. |
| `post` | string | **Yes** | The unique ID of the parent Post (required for both comments and replies). |
| `repliesTo` | string \| null | **Yes** | If this is a top-level comment, send `null`. If this is a reply, send the **ID of the comment** being replied to. |

**Constraints**
1. **Character Length:** 20 - 50,000 characters.
2. **Word Count:** Must be less than 1,000 words.
3. **Language:** Must be a supported language.

**Example: Top-Level Comment**
```json
{
  "username": "LuffyKing",
  "post": "post-id-123",
  "repliesTo": null,
  "postId": "comment-id-456",
  "text": "This is a great post about chicken!"
}
````

**Example: Reply**

```json
{
  "username": "ZoroSwords",
  "post": "post-id-123",
  "repliesTo": "comment-id-456",
  "postId": "comment-id-789",
  "text": "I think sake is better than meat."
}
```

-----

## Responses

### 1\. Success

Returns when the comment is valid, the language is supported, and the user exists.

  - **Status Code:** `200 OK`
  - **Content-Type:** `application/json`

<!-- end list -->

```json
{
  "result": true,
  "msg": "OK"
}
```

### 2\. Validation Errors (Content)

**Character Length Violation**
*Returns if text is \< 20 or \>= 50,000 characters.*

```json
{
  "result": false,
  "msg": "Prompt less than 20 characters or more than 50000 characters"
}
```

**Word Count Violation**
*Returns if text has \>= 1000 words.*

```json
{
  "result": false,
  "msg": "Prompt over the string limit (1000)"
}
```

**Unsupported Language**
*Returns if the translation service rejects the input language.*

```json
{
  "result": false,
  "msg": "Unsupported language"
}
```

### 3\. User Not Found

Returns if the `username` does not match an existing user.

```json
{
  "result": false,
  "msg": "Player does not exist"
}
```

### 4\. Server Error

Returns upon unhandled exceptions.

  - **Status Code:** `500 Internal Server Error`

<!-- end list -->

```json
{
  "result": false,
  "msg": "<Exception string details>"
}
```
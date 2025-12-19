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
| `avatar` | {data: string, contentType: string} | No | > 0 characters | New avatar URL. Data is base64 encoded image data. Allowed content types: image/jpeg, image/png, image/gif, image/webp |

> **Note:** Fields sent as `null` or empty strings `""` will be ignored and will not overwrite existing data.

### Example Request
*In this example, the user updates their bio and avatar, but keeps their existing display name.*
```json
{
  "username": "LuffyKing",
  "bio": "I found the One Piece!",
  "avatar": { "data": "<base64-encoded-image-data>", "contentType": "image/jpeg" }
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
Allows an existing user to create a new post with optional recipe details and images. This function performs several validation steps including character count, language detection (via an external translation service), and image validation. All text fields (title, content, ingredient names, and instructions) are automatically translated to supported languages. It also verifies that the `username` corresponds to an existing user account before saving the post to the database.

> **Note:** This endpoint supports up to 5 images per post. Images are uploaded to Azure Blob Storage and their URLs are stored with the post. All text content is translated and stored in multiple languages.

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
| `title` | string | **Yes** | See below | The title of the post. |
| `content` | string | **Yes** | See below | The content of the post |
| `prepTime` | int | **No** | In minutes | The prep time for the recipe |
| `ingredients` | { name: string; amount: string; unit: string }[] | **No** | Max 50 ingredients | The ingredients for the recipe. The `name` field will be translated to all supported languages. |
| `instructions` | string[] | **No** | Max 50 instructions | The instructions for the recipe. Each instruction will be translated to all supported languages. |
| `images` | array | **No** | Max 5 images, 5MB each | List of images. Each item can be an object `{ data: string, contentType: string }` or a base64 string (defaults to image/jpeg). Allowed types: image/jpeg, image/png, image/gif, image/webp |

### Text Constraints
1.  **Title Length:** Must be at least **5** characters and less than **70** characters.
2.  **Content Length:** Must be at least **5** characters and less than **25,000** characters.
3.  **Ingredient length:** `name` must be at least **1** character and less than **100** characters per ingredient.
4.  **Instruction length:** Must be at least **1** character and less than **100** characters per instruction.
5.  **Language:** Must be a supported language (validated by the backend translation service).

### Translation Behavior
The following fields are automatically translated to all supported languages:
- `title` → stored as array of `{ language: string, text: string }`
- `content` → stored as array of `{ language: string, text: string }`
- `ingredients[].name` → each ingredient's name is stored as array of `{ language: string, text: string }`
- `instructions[]` → each instruction is stored as array of `{ language: string, text: string }`

### Example Request
```json
{
  "username": "LuffyKing",
  "title": "Best Meat Recipe Ever!",
  "content": "I'm going to become the King of the Pirates! Does anyone know where the best meat is in this town?",
  "prepTime": 30,
  "ingredients": [{"name": "tomato", "amount": "2", "unit": "pieces"}, {"name": "water", "amount": "500", "unit": "ml"}],
  "instructions": ["chop the tomato", "eat the tomato", "idk"],
  "images": [
    { "data": "<base64-encoded-image-data>", "contentType": "image/jpeg" },
    { "data": "<base64-encoded-image-data>", "contentType": "image/png" }
  ]
}
```

Alternatively, images can be provided as simple base64 strings (defaults to `image/jpeg`):
```json
{
  "username": "LuffyKing",
  "title": "Best Meat Recipe Ever!",
  "content": "This is my amazing recipe!",
  "images": ["<base64-encoded-image-data>", "<base64-encoded-image-data>"]
}
```

-----

## Responses

This API returns **HTTP 200** for all logic flows. The `result` boolean indicates success or failure. **HTTP 500** is returned only for unhandled exceptions.

### 1\. Successful Creation

Returns when the user exists, the text meets all length requirements, and the language is supported.

  - **Status Code:** `201 Created`
  - **Content-Type:** `application/json`

**Response Body:**

```json
{
  "result": true,
  "msg": "Post created successfully",
  "data": {
    "postId": "unique-post-id-uuid"
  }
}
```

### 2\. Validation Errors (Content)

Returns when the `text` field violates specific constraints.

#### Scenario: Character Limit Violation

*Occurs if content is \< 5 chars or \> 25,000 chars.*

```json
{
  "result": false,
  "msg": "Post less than 5 characters or more than 25000 characters"
}
```

#### Scenario: Unsupported Language

*Occurs if the detected language is not supported by the translation service.*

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

# Taste Tracker & AI Recommendations

**Version:** 1.0

## Overview
The Taste Tracker feature allows users to log their drink experiences with ratings, notes, and flavor tags. The AI recommendation system analyzes a user's taste history to suggest personalized drink recipes using Azure OpenAI.

---

## 1. Get Taste Profiles

**Endpoint:** `/api/taste/profiles`
**Method:** `GET`
**Auth Level:** `Anonymous`

Retrieves all taste profile entries for a specific user, ordered by date tried (most recent first).

### Request

**Query Parameters**
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | The identifier of the user. |

**Example Request**
```
GET /api/taste/profiles?username=LuffyKing
```

### Responses

**Success**
- **Status Code:** `200 OK`
- **Content-Type:** `application/json`

```json
{
  "result": true,
  "msg": "OK",
  "body": [
    {
      "id": "taste-profile-123",
      "username": "LuffyKing",
      "recipeId": "recipe-456",
      "recipeName": "Mojito",
      "recipeCategory": "Cocktail",
      "rating": 5,
      "notes": "Super refreshing! Perfect for summer.",
      "dateTried": "2024-01-15T14:30:00Z",
      "flavorTags": ["refreshing", "sweet", "minty"],
      "createdAt": "2024-01-15T14:35:00Z"
    }
  ]
}
```

**Server Error**
- **Status Code:** `500 Internal Server Error`

```json
{
  "result": false,
  "msg": "<Exception string details>"
}
```

---

## 2. Create Taste Profile

**Endpoint:** `/api/taste/profile`
**Method:** `POST`
**Auth Level:** `Anonymous`

Creates a new taste profile entry for a user after trying a drink recipe.

### Request

**Headers**
| Key | Value |
| :--- | :--- |
| `Content-Type` | `application/json` |

**Body Parameters**
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | The identifier of the user. |
| `recipeId` | string | **Yes** | The unique ID of the recipe tried. |
| `recipeName` | string | **Yes** | The name of the recipe. |
| `recipeCategory` | string | **Yes** | The category (e.g., "Cocktail", "Mocktail"). |
| `rating` | number | **Yes** | Rating from 1-5 stars. |
| `notes` | string | **Yes** | User's tasting notes and comments. |
| `dateTried` | string | **Yes** | ISO 8601 date string when the drink was tried. |
| `flavorTags` | array | **Yes** | Array of flavor descriptors (e.g., ["sweet", "fruity"]). |

**Example Request**
```json
{
  "username": "LuffyKing",
  "recipeId": "recipe-789",
  "recipeName": "Piña Colada",
  "recipeCategory": "Cocktail",
  "rating": 4,
  "notes": "Creamy and tropical, but a bit too sweet for me.",
  "dateTried": "2024-01-20T18:00:00Z",
  "flavorTags": ["sweet", "creamy", "tropical"]
}
```

### Responses

**Success**
- **Status Code:** `200 OK`

```json
{
  "result": true,
  "msg": "OK",
  "body": {
    "id": "taste-profile-999",
    "username": "LuffyKing",
    "recipeId": "recipe-789",
    "recipeName": "Piña Colada",
    "recipeCategory": "Cocktail",
    "rating": 4,
    "notes": "Creamy and tropical, but a bit too sweet for me.",
    "dateTried": "2024-01-20T18:00:00Z",
    "flavorTags": ["sweet", "creamy", "tropical"],
    "createdAt": "2024-01-20T18:05:00Z"
  }
}
```

**Server Error**
- **Status Code:** `500 Internal Server Error`

```json
{
  "result": false,
  "msg": "<Exception string details>"
}
```

---

## 3. Get AI Recommendations

**Endpoint:** `/api/taste/recommendations`
**Method:** `POST`
**Auth Level:** `Anonymous`

Analyzes a user's taste history using Azure OpenAI to generate personalized drink recommendations.

### Request

**Headers**
| Key | Value |
| :--- | :--- |
| `Content-Type` | `application/json` |

**Body Parameters**
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `username` | string | **Yes** | The identifier of the user. |
| `tasteHistory` | array | **Yes** | Array of recent taste profiles (max 10 recommended). |

**Taste History Object Structure**
| Field | Type | Description |
| :--- | :--- | :--- |
| `recipe_name` | string | Name of the recipe tried. |
| `category` | string | Recipe category. |
| `rating` | number | User's rating (1-5). |
| `flavor_tags` | array | Array of flavor descriptors. |
| `notes` | string | User's tasting notes. |

**Example Request**
```json
{
  "username": "LuffyKing",
  "tasteHistory": [
    {
      "recipe_name": "Mojito",
      "category": "Cocktail",
      "rating": 5,
      "flavor_tags": ["refreshing", "sweet", "minty"],
      "notes": "Super refreshing! Perfect for summer."
    },
    {
      "recipe_name": "Piña Colada",
      "category": "Cocktail",
      "rating": 4,
      "flavor_tags": ["sweet", "creamy", "tropical"],
      "notes": "Creamy and tropical, but a bit too sweet for me."
    }
  ]
}
```

### Responses

**Success**
- **Status Code:** `200 OK`

```json
{
  "result": true,
  "msg": "OK",
  "body": {
    "taste_analysis": "Based on your preferences, you enjoy refreshing tropical flavors with mint and citrus notes. You prefer moderately sweet drinks over very sweet ones.",
    "recommendations": [
      {
        "name": "Caipirinha",
        "description": "A Brazilian classic made with cachaça, lime, and sugar over crushed ice.",
        "why_recommended": "Similar refreshing citrus profile to the Mojito you loved, with a balanced sweetness level.",
        "category": "Cocktail"
      },
      {
        "name": "Cucumber Cooler",
        "description": "A light mocktail with fresh cucumber, lime juice, mint, and sparkling water.",
        "why_recommended": "Refreshing and herbaceous like your favorite Mojito, but alcohol-free and less sweet.",
        "category": "Mocktail"
      }
    ]
  }
}
```

**Server Error**
- **Status Code:** `500 Internal Server Error`

```json
{
  "result": false,
  "msg": "<Exception string details>"
}
```

### Implementation Notes

The recommendation endpoint uses Azure OpenAI with a system prompt that:
1. Analyzes flavor preferences from highly-rated drinks
2. Identifies patterns in flavor tags and notes
3. Generates 3-5 personalized recommendations
4. Explains why each recommendation matches the user's taste profile

**Example Azure OpenAI Integration:**
```python
from openai import AzureOpenAI

client = AzureOpenAI(
    api_key=os.getenv("AZURE_OPENAI_KEY"),
    api_version="2024-02-15-preview",
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT")
)

response = client.chat.completions.create(
    model="gpt-4",
    messages=[
        {
            "role": "system",
            "content": "You are a drink recommendation expert. Analyze taste profiles and suggest drinks."
        },
        {
            "role": "user",
            "content": f"Based on this taste history: {taste_history}, recommend drinks."
        }
    ],
    temperature=0.7
)
```

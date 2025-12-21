# Database Schema Documentation

This document describes the Cosmos DB container schemas used by the SipNShare backend.

## Users Container

**Container Name:** `users`

Stores all registered user accounts including their profile information and authentication credentials.

### Schema

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | string | Yes | Auto-generated unique identifier (UUID) |
| `username` | string | Yes | Unique username for the account |
| `password` | string | Yes | User's password (hashed) |
| `displayName` | string | No | User's display name shown on their profile |
| `bio` | string | No | User's biography/description |
| `avatarUrl` | string | No | URL to the user's avatar image (stored in Azure Blob Storage or external link) |
| `createdAt` | string | Yes | Timestamp in format `MM/DD/YYYY, HH:MM:SS` |

---

### Example Document

```json
{
  "id": "ad8071f0-e869-4c85-805c-d63887a3bce1",
  "username": "testuser",
  "password": "testpass",
  "displayName": "testdisplay",
  "bio": "hello im a bio",
  "avatarUrl": "https://sipnshare.blob.core.windows.net/images/avatars/testuser_bfffc98c-f7a1-4d08-9362-36d2f5f1fbfe.jpg",
  "createdAt": "12/19/2025, 21:56:56"
}
```

---

### Notes

1. **Partition Key:** The container uses `username` as the partition key for efficient querying.

2. **Avatar Images:** When a user uploads an avatar, it is stored in Azure Blob Storage under the `images/avatars` path. The filename follows the pattern `{username}_{uuid}.{extension}`. When updating an avatar, the old image is automatically deleted from blob storage (if it was stored there).

3. **Allowed Avatar Types:** `image/jpeg`, `image/png`, `image/gif`, `image/webp`

4. **Constraints:**
   - Username: Must be unique
   - Display Name: Must be > 0 characters if provided
   - Bio: Must be > 0 characters if provided

---

## Posts Container

**Container Name:** `posts`

Stores all user-created posts including recipes with multilingual support. All text fields (title, content, ingredient names, and instructions) are automatically translated and stored in multiple languages.

### Schema

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | string | Yes | Auto-generated unique identifier (UUID) |
| `username` | string | Yes | The username of the post author |
| `title` | Translation[] | Yes | Post title with translations |
| `texts` | Translation[] | Yes | Post content/body with translations |
| `prepTime` | int \| null | No | Preparation time in minutes |
| `ingredients` | TranslatedIngredient[] | No | List of ingredients with translated names |
| `instructions` | Translation[][] | No | List of instructions, each with translations |
| `imageUrls` | string[] | No | Array of image URLs stored in Azure Blob Storage |
| `createdAt` | string | Yes | Timestamp in format `MM/DD/YYYY, HH:MM:SS` |
| `likesCount` | int | Yes | Number of likes on the post (default: 0) |
| `commentsCount` | int | Yes | Number of comments on the post (default: 0) |

---

### Type Definitions

#### Translation

Represents a text value translated into a specific language.

```typescript
{
  language: string;  // Language code (e.g., "en", "es", "zh-Hans")
  text: string;      // The translated text
}
```

#### TranslatedIngredient

Represents an ingredient with a translated name.

```typescript
{
  name: Translation[];  // Ingredient name with translations
  amount: string;       // Quantity (e.g., "2", "500")
  unit: string;         // Unit of measurement (e.g., "pieces", "ml", "cups")
}
```

---

### Supported Languages

The following languages are supported for translations:

| Code | Language |
| :--- | :--- |
| `en` | English |
| `es` | Spanish |
| `cy` | Welsh |
| `ta` | Tamil |
| `zh-Hans` | Chinese (Simplified) |
| `ar` | Arabic |

---

### Example Document

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "username": "LuffyKing",
  "title": [
    { "language": "en", "text": "Best Meat Recipe Ever!" },
    { "language": "es", "text": "¡La mejor receta de carne de todas!" },
    { "language": "cy", "text": "Rysáit Cig Gorau Erioed!" },
    { "language": "ta", "text": "எப்போதும் சிறந்த இறைச்சி செய்முறை!" },
    { "language": "zh-Hans", "text": "有史以来最棒的肉类食谱！" },
    { "language": "ar", "text": "أفضل وصفة لحوم على الإطلاق!" }
  ],
  "texts": [
    { "language": "en", "text": "I'm going to become the King of the Pirates! Does anyone know where the best meat is in this town?" },
    { "language": "es", "text": "¡Voy a convertirme en el Rey de los Piratas! ¿Alguien sabe dónde está la mejor carne en este pueblo?" },
    { "language": "cy", "text": "Rydw i'n mynd i ddod yn Frenin y Môr-ladron! Oes rhywun yn gwybod ble mae'r cig gorau yn y dref hon?" },
    { "language": "ta", "text": "நான் கடற்கொள்ளையர்களின் ராஜாவாக ஆகப் போகிறேன்! இந்த ஊரில் சிறந்த இறைச்சி எங்கே இருக்கிறது என்று யாருக்காவது தெரியுமா?" },
    { "language": "zh-Hans", "text": "我要成为海贼王！有人知道这镇上哪里的肉最好吗？" },
    { "language": "ar", "text": "سأصبح ملك القراصنة! هل يعرف أحد أين أفضل لحم في هذه المدينة؟" }
  ],
  "prepTime": 30,
  "ingredients": [
    {
      "name": [
        { "language": "en", "text": "tomato" },
        { "language": "es", "text": "tomate" },
        { "language": "cy", "text": "tomato" },
        { "language": "ta", "text": "தக்காளி" },
        { "language": "zh-Hans", "text": "番茄" },
        { "language": "ar", "text": "الطماطم" }
      ],
      "amount": "2",
      "unit": "pieces"
    },
    {
      "name": [
        { "language": "en", "text": "water" },
        { "language": "es", "text": "agua" },
        { "language": "cy", "text": "dŵr" },
        { "language": "ta", "text": "நீர்" },
        { "language": "zh-Hans", "text": "水" },
        { "language": "ar", "text": "الماء" }
      ],
      "amount": "500",
      "unit": "ml"
    }
  ],
  "instructions": [
    [
      { "language": "en", "text": "chop the tomato" },
      { "language": "es", "text": "Pica el tomate" },
      { "language": "cy", "text": "Torri'r tomato" },
      { "language": "ta", "text": "தக்காளியை நறுக்கவும்" },
      { "language": "zh-Hans", "text": "切番茄" },
      { "language": "ar", "text": "قطع الطماطم" }
    ],
    [
      { "language": "en", "text": "eat the tomato" },
      { "language": "es", "text": "Come el tomate" },
      { "language": "cy", "text": "Bwyta'r tomato" },
      { "language": "ta", "text": "தக்காளி சாப்பிடுங்கள்" },
      { "language": "zh-Hans", "text": "吃番茄" },
      { "language": "ar", "text": "كل الطماطم" }
    ]
  ],
  "imageUrls": [
    "https://sipnshare.blob.core.windows.net/images/58114980-e6f2-41f3-a452-5f8ff19eae34.png"
  ],
  "createdAt": "12/19/2025, 16:26:44",
  "likesCount": 0,
  "commentsCount": 0
}
```

---

### Notes

1. **Partition Key:** The container uses `username` as the partition key for efficient querying of user-specific posts.

2. **Translations:** All text fields are automatically translated when a post is created via the `/post/create` endpoint. The original language is detected automatically.

3. **Images:** Images are stored in Azure Blob Storage under the `images` container. The `imageUrls` field contains the full URLs to access them. Maximum of 5 images per post, each up to 5MB.

4. **Constraints:**
   - Title: 5-70 characters
   - Content: 5-25,000 characters
   - Ingredients: Maximum 50 items, name 1-100 characters each
   - Instructions: Maximum 50 items, 1-100 characters each

---

## Comments Container

**Container Name:** `comments`

Stores all comments on posts, including replies to other comments. All comment text is automatically translated and stored in multiple languages.

### Schema

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | string | Yes | Auto-generated unique identifier (UUID) |
| `postId` | string | Yes | The ID of the post being commented on |
| `username` | string | Yes | The username of the comment author |
| `text` | Translation[] | Yes | Comment text with translations |
| `likesCount` | int | Yes | Number of likes on the comment (default: 0) |
| `repliesCount` | int | Yes | Number of replies to this comment (default: 0) |
| `parentCommentId` | string | No | ID of parent comment if this is a reply |
| `createdAt` | string | Yes | Timestamp in format `MM/DD/YYYY, HH:MM:SS` |

### Notes

1. **Partition Key:** The container uses `postId` as the partition key for efficient querying of post-specific comments.
2. **Translations:** Comment text is automatically translated when created, similar to posts.
3. **Nested Replies:** Comments can be replies to other comments via the `parentCommentId` field.

---

## Post Likes Container

**Container Name:** `post_likes`

Stores all likes on posts. Each document represents a single user liking a single post.

### Schema

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | string | Yes | Auto-generated unique identifier (UUID) |
| `username` | string | Yes | The username of the user who liked the post |
| `postId` | string | Yes | The ID of the post being liked |
| `createdAt` | string | Yes | Timestamp in format `MM/DD/YYYY, HH:MM:SS` |

### Notes

1. **Partition Key:** The container uses `postId` as the partition key.
2. **Uniqueness:** Each user can only like a post once (enforced at application level).

---

## Comment Likes Container

**Container Name:** `comment_likes`

Stores all likes on comments. Each document represents a single user liking a single comment.

### Schema

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | string | Yes | Auto-generated unique identifier (UUID) |
| `username` | string | Yes | The username of the user who liked the comment |
| `commentId` | string | Yes | The ID of the comment being liked |
| `createdAt` | string | Yes | Timestamp in format `MM/DD/YYYY, HH:MM:SS` |

### Notes

1. **Partition Key:** The container uses `commentId` as the partition key.
2. **Uniqueness:** Each user can only like a comment once (enforced at application level).

"""
Azure Function for AI-powered drink recipe generation.

This endpoint uses Azure OpenAI (Phi-4) to generate creative cocktail recipes
based on user prompts and preferences (spirit, flavor, strength).
"""

import json
import logging

import azure.functions as func

from lib.openai_client import OPENAI_DEPLOYMENT, OpenAIClient

bp = func.Blueprint()


def build_drink_generation_prompt(user_prompt: str, preferences: dict) -> str:
    """
    Build the prompt for Azure OpenAI to generate a drink recipe.

    Args:
        user_prompt: User's description of desired drink
        preferences: Dict with spirit, flavor, strength preferences

    Returns:
        Formatted prompt string for the AI model
    """
    spirit = preferences.get("spirit", "any spirit")
    flavor = preferences.get("flavor", "balanced")
    strength = preferences.get("strength", "medium")

    prompt = f"""Create a creative and delicious drink recipe based on this request: "{user_prompt}"

User Preferences:
- Preferred Spirit: {spirit}
- Flavor Profile: {flavor}
- Desired Strength: {strength}

Generate a complete drink recipe in the following JSON format:
{{
  "title": "Creative drink name (catchy and memorable)",
  "description": "1-2 sentences describing the drink and its character",
  "aiReasoning": "2-3 sentences explaining why you chose this recipe given the user's preferences",
  "tags": ["tag1", "tag2", "tag3"],
  "ingredients": [
    {{"name": "Ingredient name", "amount": "2", "unit": "oz"}},
    {{"name": "Another ingredient", "amount": "1", "unit": "oz"}}
  ],
  "instructions": [
    "Step 1: Clear instruction",
    "Step 2: Another clear step",
    "Step 3: Final step"
  ]
}}

Requirements:
1. Be creative but realistic - use commonly available ingredients
2. Match the preferred spirit and flavor profile
3. Adjust alcohol content based on strength preference (Light=less alcohol, Strong=more alcohol)
4. Include 4-8 ingredients and 3-6 instruction steps
5. Give descriptive tags like "Tropical", "Refreshing", "Classic", "Spicy", etc.
6. Make instructions clear and easy to follow
7. Consider the user's prompt carefully - if they ask for something specific, deliver that"""

    return prompt


@bp.route(
    route="api/ai/generate-drink",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def generate_drink(req: func.HttpRequest) -> func.HttpResponse:
    """
    Generate an AI-powered drink recipe using Azure OpenAI.

    Request Body:
        {
            "prompt": str (user's drink description),
            "preferences": {
                "spirit": str (optional: "Vodka", "Gin", "Rum", "Tequila", "Whiskey", etc.),
                "flavor": str (optional: "Sweet", "Sour", "Bitter", "Fruity", "Herbal", "Smoky"),
                "strength": str (optional: "Light", "Medium", "Strong")
            }
        }

    Returns:
        HTTP 200: {result: true, msg: "OK", data: {title, description, aiReasoning, tags, ingredients, instructions}}
        HTTP 400: {result: false, msg: error_message}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        req_body = req.get_json()

        # Validate required fields
        if "prompt" not in req_body:
            return func.HttpResponse(
                body=json.dumps({"result": False, "msg": "Missing 'prompt' field"}),
                mimetype="application/json",
                status_code=400,
            )

        user_prompt = req_body["prompt"]
        preferences = req_body.get("preferences", {})

        # Validate prompt is not empty
        if not user_prompt or not user_prompt.strip():
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Prompt cannot be empty"}
                ),
                mimetype="application/json",
                status_code=400,
            )

        # Build prompt for AI
        ai_prompt = build_drink_generation_prompt(user_prompt, preferences)

        # Check if OpenAI client is initialized
        if OpenAIClient is None:
            logging.error("Azure OpenAI client is not initialized")
            return func.HttpResponse(
                body=json.dumps(
                    {
                        "result": False,
                        "msg": "Azure OpenAI service is not available. Check configuration.",
                    }
                ),
                mimetype="application/json",
                status_code=500,
            )

        # Call Azure OpenAI (Phi-4)
        logging.info(f"Generating drink recipe for prompt: '{user_prompt}'...")
        response = OpenAIClient.chat.completions.create(
            model=OPENAI_DEPLOYMENT,  # "Phi-4"
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert mixologist and cocktail creator with years of experience. You create creative, delicious, and realistic drink recipes. Always respond with valid JSON in the exact format requested.",
                },
                {"role": "user", "content": ai_prompt},
            ],
            temperature=0.8,  # Higher temperature for more creativity
            max_tokens=1500,  # More tokens for detailed recipes
            response_format={"type": "json_object"},  # Ensures JSON response
        )

        # Parse response
        ai_response = response.choices[0].message.content
        drink_recipe = json.loads(ai_response)

        logging.info(f"Successfully generated drink: {drink_recipe.get('title')}")
        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "data": drink_recipe}),
            mimetype="application/json",
        )

    except json.JSONDecodeError as e:
        logging.error(f"Failed to parse AI response as JSON: {e}")
        return func.HttpResponse(
            body=json.dumps(
                {
                    "result": False,
                    "msg": "AI response parsing error - invalid JSON format",
                }
            ),
            mimetype="application/json",
            status_code=500,
        )
    except ValueError as e:
        logging.error(f"Invalid request body: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": "Invalid JSON in request body"}),
            mimetype="application/json",
            status_code=400,
        )
    except Exception as e:
        logging.error(f"Error generating drink recipe: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )
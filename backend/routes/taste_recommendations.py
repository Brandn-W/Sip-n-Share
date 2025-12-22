"""
Azure Function for generating AI-powered drink recommendations.

This endpoint analyzes a user's taste history using Azure OpenAI to provide
personalized drink recommendations based on their preferences.
"""

import json
import logging

import azure.functions as func

from lib.openai_client import OPENAI_DEPLOYMENT, OpenAIClient

bp = func.Blueprint()


def build_recommendation_prompt(taste_history: list) -> str:
    """
    Build the prompt for Azure OpenAI based on user's taste history.

    Args:
        taste_history: List of dictionaries containing recipe info, ratings, and notes

    Returns:
        Formatted prompt string for the AI model
    """
    # Format taste history for the AI
    history_text = ""
    for idx, entry in enumerate(taste_history, 1):
        history_text += f"\n{idx}. {entry['recipe_name']} ({entry['category']})\n"
        history_text += f"   Rating: {entry['rating']}/5 stars\n"
        history_text += f"   Flavors: {', '.join(entry['flavor_tags'])}\n"
        history_text += f"   Notes: {entry['notes']}\n"

    prompt = f"""Based on this user's drink tasting history, analyze their taste preferences and recommend 3 drinks they would likely enjoy:

{history_text}

Provide your response in the following JSON format:
{{
  "taste_analysis": "A 2-3 sentence analysis of the user's taste preferences",
  "recommendations": [
    {{
      "name": "Drink Name",
      "description": "Brief description of the drink",
      "why_recommended": "Specific explanation of why this matches their taste profile",
      "category": "Category (e.g., Cocktail, Mocktail, etc.)",
      "ingredients": [
        {{
          "name": "Ingredient name",
          "amount": "2",
          "unit": "oz"
        }}
      ],
      "instructions": [
        "Step 1: First instruction",
        "Step 2: Second instruction",
        "Step 3: Third instruction"
      ]
    }}
  ]
}}

Focus on:
1. Identifying patterns in their high-rated drinks
2. Noting flavor preferences from their tags
3. Recommending drinks that match those preferences but offer variety
4. Explaining WHY each recommendation fits their taste profile
5. Providing complete, realistic recipes with commonly available ingredients
6. Including clear, step-by-step instructions for making each drink"""

    return prompt


@bp.route(
    route="api/taste/recommendations",
    methods=[func.HttpMethod.POST],
    auth_level=func.AuthLevel.ANONYMOUS,
)
def get_recommendations(req: func.HttpRequest) -> func.HttpResponse:
    """
    Generate AI-powered drink recommendations based on taste history.

    Request Body:
        {
            "username": str,
            "tasteHistory": [
                {
                    "recipe_name": str,
                    "category": str,
                    "rating": int,
                    "flavor_tags": list[str],
                    "notes": str
                }
            ]
        }

    Returns:
        HTTP 200: {result: true, msg: "OK", body: {taste_analysis, recommendations}}
        HTTP 200: {result: false, msg: error_message}
        HTTP 500: {result: false, msg: exception_message}
    """
    try:
        req_body = req.get_json()

        # Validate required fields
        if "username" not in req_body or "tasteHistory" not in req_body:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Missing username or tasteHistory"}
                ),
                mimetype="application/json",
            )

        taste_history = req_body["tasteHistory"]

        # Validate taste history is not empty
        if not taste_history or len(taste_history) == 0:
            return func.HttpResponse(
                body=json.dumps(
                    {"result": False, "msg": "Taste history cannot be empty"}
                ),
                mimetype="application/json",
            )

        # Build prompt from taste history
        user_prompt = build_recommendation_prompt(taste_history)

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

        # Call Azure OpenAI
        logging.info(
            f"Calling Azure OpenAI for recommendations (user: {req_body['username']})..."
        )
        response = OpenAIClient.chat.completions.create(
            model=OPENAI_DEPLOYMENT,
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert sommelier and mixologist who specializes in analyzing taste preferences and recommending drinks. Always respond with valid JSON in the exact format requested.",
                },
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.7,
            max_tokens=1000,
            response_format={"type": "json_object"},  # Ensures JSON response
        )

        # Parse response
        ai_response = response.choices[0].message.content
        recommendations = json.loads(ai_response)

        logging.info("AI recommendations generated successfully.")
        return func.HttpResponse(
            body=json.dumps({"result": True, "msg": "OK", "body": recommendations}),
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
    except Exception as e:
        logging.error(f"Error generating recommendations: {e}")
        return func.HttpResponse(
            body=json.dumps({"result": False, "msg": str(e)}),
            mimetype="application/json",
            status_code=500,
        )

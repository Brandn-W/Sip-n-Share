import logging

from lib.db import get_db_session
from lib.models import User

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def example_create_user():
    with get_db_session() as session:
        new_user = User(
            name="John Doe",
            email="john.doe@example.com",
            password="hashed_password_here",
        )
        session.add(new_user)
        session.commit()
        logger.info(f"Created user: {new_user}")
        return new_user.id


def example_read_users():
    with get_db_session() as session:
        users = session.query(User).all()
        for user in users:
            logger.info(f"User: {user}")
        return users


def example_read_user_by_email(email: str):
    with get_db_session() as session:
        user = session.query(User).filter(User.email == email).first()
        if user:
            logger.info(f"Found user: {user}")
        else:
            logger.info(f"No user found with email: {email}")
        return user


def example_update_user(user_id: int, new_name: str):
    with get_db_session() as session:
        user = session.query(User).filter(User.id == user_id).first()
        if user:
            user.name = new_name
            session.commit()
            logger.info(f"Updated user: {user}")
            return True
        else:
            logger.info(f"No user found with id: {user_id}")
            return False


def example_delete_user(user_id: int):
    with get_db_session() as session:
        user = session.query(User).filter(User.id == user_id).first()
        if user:
            session.delete(user)
            session.commit()
            logger.info(f"Deleted user with id: {user_id}")
            return True
        else:
            logger.info(f"No user found with id: {user_id}")
            return False


if __name__ == "__main__":
    logger.info("\n--- Create User ---")
    user_id = example_create_user()

    logger.info("\n--- Read All Users ---")
    example_read_users()

    logger.info("\n--- Read User by Email ---")
    example_read_user_by_email("john.doe@example.com")

    logger.info("\n--- Update User ---")
    example_update_user(user_id, "Jane Doe")

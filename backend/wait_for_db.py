import time
import os
import psycopg2
from psycopg2 import OperationalError

def wait_for_db():
    dbname = os.getenv('DB_NAME', 'crm_db')
    user = os.getenv('DB_USER', 'postgres')
    password = os.getenv('DB_PASSWORD', 'postgres')
    host = os.getenv('DB_HOST', 'localhost')
    port = os.getenv('DB_PORT', '5432')

    print(f"Waiting for database {dbname} at {host}:{port}...")
    
    while True:
        try:
            conn = psycopg2.connect(
                dbname=dbname,
                user=user,
                password=password,
                host=host,
                port=port
            )
            conn.close()
            print("Database available!")
            break
        except OperationalError as e:
            print(f"Database unavailable, waiting 1 second... Error: {e}")
            time.sleep(1)

if __name__ == "__main__":
    wait_for_db()

# Migration Instructions

The Django models have been updated but need migrations to be applied to the database.

## Issue
The `Task` model has new `created_at` and `updated_at` fields that need to be added to existing database records.

## Solution

Run these commands in the backend directory with the virtual environment activated:

```powershell
# Make sure you're in the backend directory with venv activated
cd w:\WEbsites\CRM\backend
.\venv\Scripts\Activate.ps1

# Create migrations - when prompted, select option 1 and press Enter
python manage.py makemigrations

# When you see:
# "It is impossible to add the field 'created_at' with 'auto_now_add=True' to task..."
# Select option: 1
# Then press Enter to accept the default (timezone.now)

# Apply migrations
python manage.py migrate

# Create a superuser if you haven't already
python manage.py createsuperuser

# Set the superuser's role to ADMIN
python manage.py shell
```

In the Django shell:
```python
from core.models import User
user = User.objects.get(username='your_username')  # Replace with your username
user.role = 'ADMIN'
user.save()
exit()
```

## Create Sample Pipeline Data

```python
python manage.py shell
```

```python
from sales.models import Pipeline, Stage

# Create default pipeline
pipeline = Pipeline.objects.create(
    name='Sales Pipeline',
    is_default=True,
    is_active=True
)

# Create stages
Stage.objects.create(pipeline=pipeline, name='Lead', order=1, probability=10, color='#94a3b8')
Stage.objects.create(pipeline=pipeline, name='Qualified', order=2, probability=25, color='#60a5fa')
Stage.objects.create(pipeline=pipeline, name='Proposal', order=3, probability=50, color='#fbbf24')
Stage.objects.create(pipeline=pipeline, name='Negotiation', order=4, probability=75, color='#fb923c')
Stage.objects.create(pipeline=pipeline, name='Closed Won', order=5, probability=100, color='#34d399')

exit()
```

## Start the Server

```powershell
python manage.py runserver 8000
```

## Test the API

1. **Login** - POST to `http://localhost:8000/api/auth/token/`
   ```json
   {
     "username": "your_username",
     "password": "your_password"
   }
   ```

2. **Get Profile** - GET `http://localhost:8000/api/users/me/`
   - Header: `Authorization: Bearer YOUR_ACCESS_TOKEN`

3. **Dashboard** - GET `http://localhost:8000/api/dashboard/summary/`
   - Header: `Authorization: Bearer YOUR_ACCESS_TOKEN`

The backend is now ready to use with the frontend!

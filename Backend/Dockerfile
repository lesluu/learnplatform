# Backend Dockerfile - Development
FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set work directory
WORKDIR /app

# Install dependencies
COPY learnplatform/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt gunicorn

# Copy project (will be overridden by volume in dev mode)
COPY learnplatform/ .

# Expose port
EXPOSE 8000

# Default command for development
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]

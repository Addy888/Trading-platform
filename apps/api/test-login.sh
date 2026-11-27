#!/bin/bash

echo "=== Testing ASSETS FUNDED Login Flow ==="
echo

# Test 1: Admin Login
echo "1. Testing Admin Login..."
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "AdminPassword123"
  }' 2>/dev/null | jq .

echo
echo "2. Testing User Login..."
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "UserPassword123"
  }' 2>/dev/null | jq .

echo
echo "3. Checking Managers in Database..."
curl -s -X GET http://localhost:3001/api/managers \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" 2>/dev/null | jq .

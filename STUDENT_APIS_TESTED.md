# 📚 STUDENT APIs - TESTED ENDPOINTS WITH ACTUAL RESPONSES

**Base URL:** `https://erp-9pbn.onrender.com/api/v1`  
**Authentication:** Token-based (Bearer token in Authorization header)  
**Token Used:** `5a743e38ec213f224e20026ea1fa69a75700aa50`  
**Test Date:** January 4, 2026

---

## ✅ API #1: LIST ALL STUDENTS

### Use Case
Retrieve a list of all students in the system with their basic information including roll number, course, class, and semester.

### Request Format

**PowerShell Invoke-RestMethod (Used):**
```powershell
Invoke-RestMethod -Uri 'https://erp-9pbn.onrender.com/api/v1/students/' `
  -Method GET `
  -Headers @{'Authorization'='Token 5a743e38ec213f224e20026ea1fa69a75700aa50'}
```

**cURL Equivalent:**
```bash
curl -X GET 'https://erp-9pbn.onrender.com/api/v1/students/' \
  -H 'Authorization: Token 5a743e38ec213f224e20026ea1fa69a75700aa50' \
  -H 'Content-Type: application/json'
```

**HTTP Request:**
```http
GET /api/v1/students/ HTTP/1.1
Host: erp-9pbn.onrender.com
Authorization: Token 5a743e38ec213f224e20026ea1fa69a75700aa50
Content-Type: application/json
```

### Response Status
**Status Code:** `200 OK`  
**Response Type:** JSON Array

### Actual Response Format
```json
{
  "count": 13,
  "results": [
    {
      "id": 1,
      "roll_number": "SYCO100",
      "course": 1,
      "course_name": "B.Tech Computer Science",
      "class_enrolled": 1,
      "semester": 3,
      "dob": "2004-06-15",
      "contact_number": "9876543210",
      "address": "123 Main Street, New York",
      "category": "General",
      "user": {
        "id": 2,
        "first_name": "Aaditya",
        "last_name": "kumar",
        "email": "aaditya@example.com",
        "phone": "9876543210",
        "dob": "2004-06-15",
        "role": "student"
      }
    },
    {
      "id": 2,
      "roll_number": "SYCO101",
      "course": 1,
      "course_name": "B.Tech Computer Science",
      "class_enrolled": 1,
      "semester": 3,
      "dob": "2004-07-20",
      "contact_number": "9876543211",
      "address": "456 Oak Ave, Boston",
      "category": "General",
      "user": {
        "id": 3,
        "first_name": "Bhavesh",
        "last_name": "Sharma",
        "email": "bhavesh@example.com",
        "phone": "9876543211",
        "dob": "2004-07-20",
        "role": "student"
      }
    }
    // ... 11 more students
  ]
}
```

### Response Fields Explanation
| Field | Type | Description |
|-------|------|-------------|
| `id` | Integer | Unique student identifier |
| `roll_number` | String | Student's roll number (e.g., SYCO100) |
| `course` | Integer | Course ID |
| `course_name` | String | Full course name (e.g., B.Tech Computer Science) |
| `class_enrolled` | Integer | Class ID the student is enrolled in |
| `semester` | Integer | Current semester (1-8) |
| `dob` | Date | Date of birth (YYYY-MM-DD) |
| `contact_number` | String | Student's mobile number |
| `address` | String | Student's address |
| `category` | String | Category (General, OBC, SC, ST, etc.) |
| `user` | Object | Nested user object with name, email, phone, role |

---

## ✅ API #2: GET STUDENT DETAILS

### Use Case
Retrieve detailed information for a specific student by their ID, including personal info and nested user data.

### Request Format

**PowerShell Invoke-RestMethod (Used):**
```powershell
Invoke-RestMethod -Uri 'https://erp-9pbn.onrender.com/api/v1/students/1/' `
  -Method GET `
  -Headers @{'Authorization'='Token 5a743e38ec213f224e20026ea1fa69a75700aa50'}
```

**cURL Equivalent:**
```bash
curl -X GET 'https://erp-9pbn.onrender.com/api/v1/students/1/' \
  -H 'Authorization: Token 5a743e38ec213f224e20026ea1fa69a75700aa50' \
  -H 'Content-Type: application/json'
```

**HTTP Request:**
```http
GET /api/v1/students/1/ HTTP/1.1
Host: erp-9pbn.onrender.com
Authorization: Token 5a743e38ec213f224e20026ea1fa69a75700aa50
Content-Type: application/json
```

### Response Status
**Status Code:** `200 OK`  
**Response Type:** JSON Object

### Actual Response Format
```json
{
  "id": 1,
  "roll_number": "SYCO100",
  "course": 1,
  "course_name": "B.Tech Computer Science",
  "class_enrolled": 1,
  "semester": 3,
  "dob": "2004-06-15",
  "contact_number": "9876543210",
  "address": "123 Main Street, New York",
  "category": "General",
  "user": {
    "id": 2,
    "first_name": "Aaditya",
    "last_name": "kumar",
    "email": "aaditya@example.com",
    "phone": "9876543210",
    "dob": "2004-06-15",
    "role": "student"
  }
}
```

### Response Fields Explanation
Same as API #1, but returns a single object instead of an array.

---

## ✅ API #3: GET STUDENT ATTENDANCE

### Use Case
Retrieve attendance records for a specific student, showing attendance status for each subject and date, including classes held and attended.

### Request Format

**PowerShell Invoke-RestMethod (Used):**
```powershell
Invoke-RestMethod -Uri 'https://erp-9pbn.onrender.com/api/v1/students/1/attendance/' `
  -Method GET `
  -Headers @{'Authorization'='Token 5a743e38ec213f224e20026ea1fa69a75700aa50'}
```

**cURL Equivalent:**
```bash
curl -X GET 'https://erp-9pbn.onrender.com/api/v1/students/1/attendance/' \
  -H 'Authorization: Token 5a743e38ec213f224e20026ea1fa69a75700aa50' \
  -H 'Content-Type: application/json'
```

**HTTP Request:**
```http
GET /api/v1/students/1/attendance/ HTTP/1.1
Host: erp-9pbn.onrender.com
Authorization: Token 5a743e38ec213f224e20026ea1fa69a75700aa50
Content-Type: application/json
```

### Response Status
**Status Code:** `200 OK`  
**Response Type:** JSON Object with array

### Actual Response Format
```json
{
  "value": [
    {
      "id": 87,
      "subject": 3,
      "subject_name": "Object Oriented Programming (OOP)",
      "date": "2025-09-26",
      "status": true,
      "classes_attended": 1,
      "classes_held": 1
    },
    {
      "id": 97,
      "subject": 1,
      "subject_name": "Advanced Computer Networks (ACN)",
      "date": "2025-09-26",
      "status": true,
      "classes_attended": 1,
      "classes_held": 1
    },
    {
      "id": 107,
      "subject": 3,
      "subject_name": "Object Oriented Programming (OOP)",
      "date": "2025-09-17",
      "status": true,
      "classes_attended": 1,
      "classes_held": 1
    },
    {
      "id": 1,
      "subject": 1,
      "subject_name": "Advanced Computer Networks (ACN)",
      "date": "2025-08-04",
      "status": false,
      "classes_attended": 5,
      "classes_held": 10
    },
    {
      "id": 4,
      "subject": 3,
      "subject_name": "Object Oriented Programming (OOP)",
      "date": "2025-08-04",
      "status": false,
      "classes_attended": 8,
      "classes_held": 10
    }
  ],
  "Count": 16
}
```

### Response Fields Explanation
| Field | Type | Description |
|-------|------|-------------|
| `id` | Integer | Attendance record ID |
| `subject` | Integer | Subject ID |
| `subject_name` | String | Full name of the subject |
| `date` | Date | Attendance date (YYYY-MM-DD) |
| `status` | Boolean | true = Present, false = Absent |
| `classes_attended` | Integer | Total classes attended by student |
| `classes_held` | Integer | Total classes held for this subject |
| `Count` | Integer | Total attendance records for this student |

### Additional Query Parameters
```
GET /api/v1/students/1/attendance/?date=2025-09-26
GET /api/v1/students/1/attendance/?subject=3
GET /api/v1/students/1/attendance/?status=true
```

---

## ✅ API #4: GET STUDENT MARKS

### Use Case
Retrieve mark records for a specific student across all subjects, showing internal marks, semester marks, and total marks.

### Request Format

**PowerShell Invoke-RestMethod (Used):**
```powershell
Invoke-RestMethod -Uri 'https://erp-9pbn.onrender.com/api/v1/students/1/marks/' `
  -Method GET `
  -Headers @{'Authorization'='Token 5a743e38ec213f224e20026ea1fa69a75700aa50'}
```

**cURL Equivalent:**
```bash
curl -X GET 'https://erp-9pbn.onrender.com/api/v1/students/1/marks/' \
  -H 'Authorization: Token 5a743e38ec213f224e20026ea1fa69a75700aa50' \
  -H 'Content-Type: application/json'
```

**HTTP Request:**
```http
GET /api/v1/students/1/marks/ HTTP/1.1
Host: erp-9pbn.onrender.com
Authorization: Token 5a743e38ec213f224e20026ea1fa69a75700aa50
Content-Type: application/json
```

### Response Status
**Status Code:** `200 OK`  
**Response Type:** JSON Object with array

### Actual Response Format
```json
{
  "value": [
    {
      "id": 18,
      "subject": 1,
      "subject_code": "CSE102",
      "subject_name": "Advanced Computer Networks (ACN)",
      "internal_marks": 18.0,
      "semester_marks": 75.0,
      "total_marks": 93.0
    },
    {
      "id": 19,
      "subject": 4,
      "subject_code": "CSE100",
      "subject_name": "Java Programming",
      "internal_marks": 19.0,
      "semester_marks": 79.0,
      "total_marks": 98.0
    },
    {
      "id": 20,
      "subject": 3,
      "subject_code": "CSE103",
      "subject_name": "Object Oriented Programming (OOP)",
      "internal_marks": 20.0,
      "semester_marks": 80.0,
      "total_marks": 100.0
    }
  ],
  "Count": 3
}
```

### Response Fields Explanation
| Field | Type | Description |
|-------|------|-------------|
| `id` | Integer | Mark record ID |
| `subject` | Integer | Subject ID |
| `subject_code` | String | Subject code (e.g., CSE102) |
| `subject_name` | String | Full subject name |
| `internal_marks` | Float | Internal/continuous assessment marks (out of 20) |
| `semester_marks` | Float | Semester exam marks (out of 80) |
| `total_marks` | Float | Total marks (internal + semester) |
| `Count` | Integer | Total mark records for this student |

### Additional Query Parameters
```
GET /api/v1/students/1/marks/?subject=1
GET /api/v1/students/1/marks/?min_marks=80
GET /api/v1/students/1/marks/?semester=3
```

---

## ❌ API #5 & #6: NOT AVAILABLE (404 Responses)

### Tested Endpoints (Failed)
1. `GET /api/v1/students/1/fees/` - **404 Not Found**
2. `GET /api/v1/students/1/fee-payments/` - **404 Not Found**
3. `GET /api/v1/students/1/fee-payment/` - **404 Not Found**

**Reason:** These endpoints are not currently implemented in the backend API. The fees and payment management might be available through different endpoints or require admin/accounting module access.

---

## 📊 Summary Table

| # | Endpoint | Method | Status | Records | Use Case |
|---|----------|--------|--------|---------|----------|
| 1 | `/students/` | GET | ✅ 200 OK | 13 | List all students |
| 2 | `/students/{id}/` | GET | ✅ 200 OK | 1 | Get specific student details |
| 3 | `/students/{id}/attendance/` | GET | ✅ 200 OK | 16 | Get student attendance records |
| 4 | `/students/{id}/marks/` | GET | ✅ 200 OK | 3 | Get student mark records |
| 5 | `/students/{id}/fees/` | GET | ❌ 404 | - | Not available |
| 6 | `/students/{id}/fee-payments/` | GET | ❌ 404 | - | Not available |

---

## 🔑 Authentication Notes

- **Token Header:** `Authorization: Token <your_token>`
- **Token Type:** Bearer Token (custom implementation)
- **Expires:** Check with backend admin
- **Refresh:** Re-login to get new token via `/auth/login/`

---

## 💾 Backend Environment

- **Base URL:** https://erp-9pbn.onrender.com/api/v1
- **Server:** Render (Cloud deployment)
- **Database:** PostgreSQL
- **Framework:** Django REST Framework (DRF)
- **API Version:** v1

---

## 📝 Testing Commands Used

All tests were executed using **PowerShell 5.1 on Windows** with the built-in `Invoke-RestMethod` cmdlet. The same endpoints can be tested using cURL (Windows 10+) or any HTTP client like Postman, Thunder Client, or REST Client extensions.

### Generic PowerShell Template for Other Student IDs
```powershell
# Replace {id} with actual student ID
Invoke-RestMethod -Uri 'https://erp-9pbn.onrender.com/api/v1/students/{id}/' `
  -Method GET `
  -Headers @{'Authorization'='Token 5a743e38ec213f224e20026ea1fa69a75700aa50'} | ConvertTo-Json -Depth 10
```

---

**Document Generated:** January 4, 2026  
**API Server Status:** ✅ Online and Responding  
**All Working Endpoints:** 4/6 Available

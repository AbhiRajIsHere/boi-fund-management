# BOI Team Meeting - ISO & Aadhaar Integration Questions

**Meeting Date:** _______________  
**Attendees:** _______________  
**Project:** BOI Fund Management System  

---

## AADHAAR AUTHENTICATION

### Setup & Credentials
- [ ] 1. What are the sandbox credentials/API keys we should use for development?
- [ ] 2. When do we transition from sandbox to production environment?
- [ ] 3. How do we obtain/rotate the signing certificate (for XML-DSig)?
- [ ] 4. Where do we download the UIDAI encryption certificate and how often is it updated?
- [ ] 5. What's the license key renewal process?

**Notes:**
```
Sandbox Credentials: _____________________________________
Production Credentials: _____________________________________
Certificate Location: _____________________________________
License Key: _____________________________________
Renewal Date: _____________________________________
```

### Integration Flow
- [ ] 6. What's the exact request/response format for Aadhaar auth?
- [ ] 7. Do you have example API requests we can use for testing?
- [ ] 8. What HTTP headers are required (authentication, content-type, etc.)?
- [ ] 9. How long is the Aadhaar auth token valid? Do we need to refresh it?
- [ ] 10. What should we do if Aadhaar auth fails - show error to user or fallback to another method?

**Notes:**
```
Request Format: _____________________________________
Response Format: _____________________________________
Token Validity: _____________________________________
Fallback Method: _____________________________________
```

### Error Handling
- [ ] 11. What are the common error codes and what do they mean?
- [ ] 12. How should we handle timeout scenarios?
- [ ] 13. What's the retry policy if the API is temporarily down?
- [ ] 14. Can a user retry Aadhaar auth multiple times or is there a limit?

**Error Code Reference:**
| Code | Meaning | Action |
|------|---------|--------|
| | | |
| | | |
| | | |

**Timeout Policy:** _____________________________________  
**Retry Policy:** _____________________________________  
**Max Retries:** _____________________________________

### Security & Compliance
- [ ]
- [ ] 16. Are there compliance requirements (PII handling, audit logging)?
- [ ] 17. Should sensitive Aadhaar data be logged and if so, how?
- [ ] 18. What's the data retention policy for Aadhaar auth logs?

**Notes:**
```

Compliance Requirements: _____________________________________
Logging Requirements: _____________________________________
Data Retention: _____________________________________
```

---

## ISO AUTHENTICATION / TRANSACTIONS

### What is ISO in this context?
- [ ] 19. Are we using ISO 20022 for payment messaging or ISO 8583 for card transactions?
- [ ] 20. Is this for IMPS/NEFT/RTGS transfers or something else?

**Notes:**
```
ISO Standard: _____________________________________
Use Case: _____________________________________
Payment Type: _____________________________________
```

### Integration Details
- [ ] 21. What are the ISO API endpoints (sandbox + production)?
- [ ] 22. What credentials/API keys do we need?
- [ ] 23. How do we establish secure connection (SSL/TLS, mutual auth)?
- [ ] 24. What's the message format (XML, JSON, ISO field format)?
- [ ] 25. Do you have API documentation or Swagger/OpenAPI spec?

**API Endpoints:**
```
Sandbox: _____________________________________
Production: _____________________________________
Port: _____________________________________
Protocol: _____________________________________
```

**Credentials:**
```
API Key: _____________________________________
Username: _____________________________________
Password: _____________________________________
```

**Documentation Links:**
```
API Docs: _____________________________________
Swagger URL: _____________________________________
Schema: _____________________________________
```

### Request/Response Format
- [ ] 26. What fields are mandatory vs optional in an ISO transaction request?
- [ ] 27. What does a successful transaction response look like?
- [ ] 28. How do we map our internal transaction data to ISO format?
- [ ] 29. What's the transaction ID format returned by ISO?

**Sample Request:**
```
[Paste or attach sample request here]
```

**Sample Response:**
```
[Paste or attach sample response here]
```

**Field Mapping:**
```
Our Field → ISO Field
________________________ → ________________________
________________________ → ________________________
________________________ → ________________________
```

### Transaction Flow
- [ ] 30. What's the step-by-step flow for initiating an ISO transaction?
- [ ] 31. Is it synchronous (wait for response) or asynchronous (callback)?
- [ ] 32. If asynchronous, how do we track transaction status?
- [ ] 33. How long does an ISO transaction typically take?
- [ ] 34. Can transactions be cancelled/reversed after submission?

**Transaction Flow Steps:**
```
1. _____________________________________
2. _____________________________________
3. _____________________________________
4. _____________________________________
5. _____________________________________
```

**Flow Type:** ☐ Synchronous  ☐ Asynchronous  

**Status Tracking:** _____________________________________  
**Average Processing Time:** _____________________________________  
**Reversal Policy:** _____________________________________

### Error Handling & Status Codes
- [ ] 35. What are the ISO error/response codes and their meanings?
- [ ] 36. How should we handle "pending" transactions?
- [ ] 37. What happens if we submit a duplicate transaction by mistake?
- [ ] 38. How do we handle partial failures (e.g., 2 of 3 transfers succeed)?

**ISO Response Codes:**
| Code | Status | Meaning | Action |
|------|--------|---------|--------|
| | | | |
| | | | |
| | | | |

**Pending Transaction Handling:** _____________________________________  
**Duplicate Handling:** _____________________________________  
**Partial Failure Handling:** _____________________________________

### Reconciliation & Auditing
- [ ] 39. Do you provide transaction logs/reports we should pull daily?
- [ ] 40. How do we reconcile ISO transactions with our database records?
- [ ] 41. Are there timing gaps between ISO confirmation and when funds actually move?
- [ ] 42. What audit trail/logging do you require from us?

**Reconciliation Schedule:** _____________________________________  
**Report Format:** _____________________________________  
**Report Frequency:** _____________________________________  
**Timing Gap:** _____________________________________  
**Audit Requirements:** _____________________________________

### Rate Limits & Capacity
- [ ] 43. Are there daily transaction limits or volume limits?
- [ ] 44. What's the maximum transaction amount?
- [ ] 45. Are there transaction frequency limits (e.g., max per hour)?
- [ ] 46. What happens if we exceed limits?

**Daily Limit:** _____________________________________  
**Hourly Limit:** _____________________________________  
**Max Transaction Amount:** _____________________________________  
**Min Transaction Amount:** _____________________________________  
**Excess Limit Action:** _____________________________________

### Security
- [ ] 47. How should we store ISO API credentials?
- [ ] 48. Should we encrypt transaction data in transit?
- [ ] 49. What's your data retention policy for transaction records?

**Notes:**
```
Credential Storage: _____________________________________
Encryption in Transit: _____________________________________
Data Retention: _____________________________________
```

---

## GENERAL INTEGRATION QUESTIONS

### Current Status
- [ ] 50. What's the current integration status - is there working code we can reference?
- [ ] 51. Are there existing test accounts/CLF IDs we can use?
- [ ] 52. What's been tested and what hasn't?

**Notes:**
```
Current Status: _____________________________________
Working Code: _____________________________________
Test Accounts: _____________________________________
Tested Features: _____________________________________
Untested Features: _____________________________________
```

### Support & Escalation
- [ ] 53. Who should we contact if integration breaks?
- [ ] 54. What's the SLA for support tickets?
- [ ] 55. Are there known issues or gotchas we should be aware of?

**Support Contact:**
```
Name: _____________________________________
Email: _____________________________________
Phone: _____________________________________
Hours: _____________________________________
```

**SLA:** _____________________________________  
**Known Issues:** _____________________________________

### Testing
- [ ] 56. Can you provide test data/scenarios we should verify?
- [ ] 57. How do we test edge cases (network failures, timeouts, invalid data)?
- [ ] 58. Is there a pre-production/staging environment we should test against?

**Test Data:**
```
Test Account: _____________________________________
Test Amount: _____________________________________
Test IDs: _____________________________________
```

**Staging Environment:** _____________________________________  
**Test Scenarios:** _____________________________________

### Documentation
- [ ] 59. Can you share any existing documentation or diagrams?
- [ ] 60. Are there architectural diagrams showing how ISO/Aadhaar fit into the overall flow?

**Documentation Location:** _____________________________________  
**Diagrams:** ☐ Received  ☐ Not Available  
**Documentation Format:** _____________________________________

---

## ACTION ITEMS & FOLLOW-UPS

| Item | Owner | Due Date | Status |
|------|-------|----------|--------|
| | | | |
| | | | |
| | | | |

---

## KEY CONTACTS

**BOI Team Lead:**
- Name: _____________________________________
- Email: _____________________________________
- Phone: _____________________________________

**Aadhaar Specialist:**
- Name: _____________________________________
- Email: _____________________________________
- Phone: _____________________________________

**ISO Specialist:**
- Name: _____________________________________
- Email: _____________________________________
- Phone: _____________________________________

**Support Escalation:**
- Name: _____________________________________
- Email: _____________________________________
- Phone: _____________________________________

---

## NEXT MEETING

**Date:** _____________________________________  
**Time:** _____________________________________  
**Topics:** _____________________________________

---

## MEETING NOTES

```
[Use this section to take notes during the meeting]

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

```

---

## IMPORTANT REMINDERS FOR THE MEETING

✅ **Before Meeting:**
- [ ] Print this document
- [ ] Bring laptop/notepad for notes
- [ ] Review current codebase for Aadhaar/ISO integration
- [ ] List current blockers/issues

✅ **During Meeting:**
- [ ] Record the meeting (if permitted)
- [ ] Get contact info for follow-up questions
- [ ] Ask for code examples and SDK links
- [ ] Request sample test data
- [ ] Clarify timeline for go-live
- [ ] Document exact API endpoints
- [ ] Ask about monitoring/alerting

✅ **After Meeting:**
- [ ] Send summary email with action items
- [ ] Organize all received documentation
- [ ] Update project timeline based on learnings
- [ ] Schedule follow-up if needed
- [ ] Share key decisions with development team

---

**Document Prepared:** May 4, 2026  
**Project:** BOI Fund Management System  
**Version:** 1.0

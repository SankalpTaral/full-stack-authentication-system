 # Step1 :
Imagine frontend sends the request
```js
{
  "name": "Sankalp",
  "email": "sankalp@gmail.com",
  "password": "password123"
}

```
Our backend should accept request
Name must be string
email must have  properformat
password must be atleast 8 characters

But here's the problem: the backend cannot trust the data sent by the frontend.

Someone can send:

```js

{
  "name": 123,
  "email": "hello",
  "password": true
}

```
We need to validate this data before processing it.
Zod is a schema validation library we define rules for data , and zod checks wheter the incoming data follows the rule

Main job is to validate data coming from client



# Understanding the code part 
src/validators/auth.validator.js
``` js
import { z } from "zod"; 

export const registerSchema = z.object({
  name: z.string().min(2).max(50),

  email: z.string().email(),

  password: z.string().min(8).max(64),
});

```
1. import z from zod z has all the methods we need for validation schema it is named import {z}

2. Create an object schema 
    z.object() tells zod that incoming data should be an object

3. Validate name : z.string().min(2).max(50),
- z.string() → name must be a string.
- .min(2) → minimum 2 characters.
- .max(50) → maximum 50 characters.

4. Validate email must be a string and should follow the valid email format
- email: z.string().email(),

5. password : z.string().min(8).max(64) password contains btw 8-64


- If you want only specific fields to be sent in zod then you can do like this

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
}).strict();

# without strict what happens
``` js
   {
    name : "Sankalp",
    email : "test@gmail.com"
    role : "admin"
   } 

  // now u dont include .strict()

// this ur schema 
  const schema = z.object({
  name: z.string(),
  email: z.string().email(),
});

/*

* client will send the express server catches the request
* then before anything like middleware runs data is validated
* so ur passing name , email , role but in zod ur validating it so zod no strict na zod will strip it down
* so zod ka result will be
 {
    success : true,
    data : {
        name : "Sankalp",
        email : "test@gmail.com"
    }
 }
 role is stripped down but remember you can access {role} from req.body thats not good pratice
 we always use strict and we never usr req.body we use result.data
 Important: Always use result.data in your controller, not req.body, after validation.
 */ 
```

#  Why we store it in variable ? registerSchema
- bc we store it so that we can export and reuse whenever we wnt the same validation rules when registeration data comes in 

like this in main file whenever we want to perfrom validation registerSchema.safeParse(req.body); 

# What is safeParse
- .safeParse() is a method that checks incoming data against ur schema
- it returns one of the two results
const result = registerSchema.safeParse(req.body); 
1. valid data

{
    sucess : true
    data : {what all data u passed in schema with values comes here }
}

2. invalid data
{
    success : false
    error :  {issues [...]}
}

# in our file we write to check if data is passed all rules or no we use the success


  ``` js 
   if (!result.success) {
  return res.status(400).json({
    errors: result.error.issues,
  });
}

// if validation succeeds we use this 
const { name, email, password } = result.data;

```
- registerSchema = validation rules.
- .safeParse() = checks data against those rules.
- result = contains the validation outcome.
- email : z.string().email("Invalid email address") we write the custom error message
``` js
- export const loginSchema = z.object({
  email : z.string().email("Invalid email address"),
  password : z.string().min(8,"Password must have atleast 8 characters")
}).strict();// use .strict outside okay 
```

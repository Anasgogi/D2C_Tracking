# Admin Tool for Brand Application API

## Overview
This project is an internal admin tool designed to manage brand applications. It provides a RESTful API for handling brand-related operations and a simple frontend interface for user interactions.

## Project Structure
```
admin-tool
├── src
│   ├── server.js               # Entry point of the application
│   ├── controllers             # Contains business logic for brand operations
│   │   └── brandController.js
│   ├── routes                  # Defines API routes
│   │   └── brandRoutes.js
│   ├── middleware              # Middleware functions
│   │   └── errorHandler.js
│   └── utils                   # Utility functions
│       └── validators.js
├── public
│   ├── index.html              # Main HTML file for the frontend
│   ├── css                     # CSS styles
│   │   └── styles.css
│   └── js                      # JavaScript for frontend interactions
│       └── app.js
├── package.json                # npm configuration file
└── README.md                   # Project documentation
```

## Setup Instructions
1. Clone the repository:
   ```
   git clone <repository-url>
   cd admin-tool
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the server:
   ```
   npm start
   ```

4. Access the application:
   Open your browser and navigate to `http://localhost:3000`.

## API Endpoints
- **POST /api/brands**: Create a new brand.
- **GET /api/brands**: Retrieve a list of brands (with optional filters).
- **GET /api/brands/:id**: Retrieve a single brand by ID.
- **PATCH /api/brands/:id/status**: Update the status of a brand.
- **POST /api/brands/:id/notes**: Add a note to a brand.
- **GET /api/brands/summary**: Retrieve a summary of brands for the dashboard.

## Usage Guidelines
- Ensure that all requests to the API are properly authenticated.
- Validate input data using the provided utility functions in `validators.js`.
- Handle errors gracefully using the middleware in `errorHandler.js`.

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any enhancements or bug fixes.
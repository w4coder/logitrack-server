#!/bin/bash

# Create the directory structure
mkdir -p src/auth src/data src/routes src/services src/types

# Create files in src/
touch src/app.ts src/server.ts

# Create files in src/auth/
touch src/auth/auth.ts src/auth/middleware.ts

# Create files in src/data/
touch src/data/mockData.ts src/data/store.ts

# Create files in src/routes/
touch src/routes/users.routes.ts \
      src/routes/clients.routes.ts \
      src/routes/items.routes.ts \
      src/routes/convoys.routes.ts

# Create files in src/services/
touch src/services/items.service.ts \
      src/services/convoys.service.ts \
      src/services/geo.service.ts

# Create files in src/types/
touch src/types/index.ts

echo "Project hierarchy created successfully!"
export const ApiEndpoints = {
  // Group related user endpoints
  USERS: {
    BASE: 'Users',
    BY_EMAIL: 'Users/byemail'
  },
  
  // Endpoint for roles
  ROLES: 'Roles',

  // Endpoint for user-role associations
  USER_ROLES: 'UserRoles',

  // ADD THIS NEW SECTION for transaction endpoints
  TRANSACTIONS: {
    BASE: 'TransactionReceiver',
    RECEIVE: 'receive'
  },

   TOKEN: 'Token'

};

// You can also centralize query parameter keys
export const ApiQueryParams = {
  USER_ID: 'user_id'
};
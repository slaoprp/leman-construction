export const schema = {
  multitenancy: 'hard',
  infrastructure: {
    multitenancy: 'hard',
    db_strategy: 'multi-provider-ready'
  },
  worker: {
    enabled: true,
    queues: ['reports', 'sync']
  },
  entities: [
    {
      name: 'Organization',
      db: 'master',
      fields: [
        { name: 'id', type: 'uuid', primary: true },
        { name: 'name', type: 'string', required: true },
        { name: 'slug', type: 'string', unique: true },
        { name: 'db_provider', type: 'string', default: 'neon' },
        { name: 'db_host', type: 'string' },
        { name: 'db_port', type: 'number' },
        { name: 'db_name', type: 'string' },
        { name: 'db_username', type: 'string' },
        { name: 'db_ssl', type: 'boolean', default: true },
        { name: 'last_migration_at', type: 'timestamp' },
        { name: 'migration_status', type: 'string' },
        { name: 'connection_health', type: 'string' }
      ]
    },
    {
      name: 'User',
      db: 'master',
      fields: [
        { name: 'id', type: 'uuid', primary: true },
        { name: 'email', type: 'string', unique: true },
        { name: 'password', type: 'string' }
      ]
    }
  ]
}

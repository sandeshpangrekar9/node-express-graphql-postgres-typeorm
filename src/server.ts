import app from './app.js';
import { appConfig } from './config/app.config.js';
import { AppDataSource } from './database/data-source.js';
import { configureGraphQL } from './graphql/graphql-server.js';

async function startServer(): Promise<void> {
  try {
    // ----- Database initialization ----- //
    await AppDataSource.initialize();

    console.log('Database connected successfully.');

    // ----- GraphQL initialization ----- //
    await configureGraphQL(app);

    console.log('GraphQL server initialized successfully.');

    // ----- Start Express server ----- //
    app.listen(appConfig.port, () => {
      console.log(`${appConfig.appName} is running.`);
      console.log(`Server URL: http://localhost:${appConfig.port}`);
      console.log(`GraphQL URL: http://localhost:${appConfig.port}/graphql`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);

    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }

    process.exitCode = 1;
  }
}

void startServer();

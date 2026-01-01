import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("MONGODB_URI is not set");
}

const mongoClient = new MongoClient(mongoUri);
void mongoClient.connect();

const mongoDbName = process.env.MONGODB_DB_NAME;
export const mongoDb = mongoDbName
  ? mongoClient.db(mongoDbName)
  : mongoClient.db();

export const getCollection = <T>(name: string) => mongoDb.collection<T>(name);

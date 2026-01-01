import { MOCK_USERS, MOCK_CLIENTS, MOCK_ITEMS, MOCK_CONVOYS } from "./mockData";
import type { User, Client, Item, Convoy } from "../types";

const clone = <T>(data: T): T => structuredClone(data);

export let users: User[] = clone(MOCK_USERS);
export let clients: Client[] = clone(MOCK_CLIENTS);
export let items: Item[] = clone(MOCK_ITEMS);
export let convoys: Convoy[] = clone(MOCK_CONVOYS);

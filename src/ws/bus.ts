import { EventEmitter } from "events";
export const wsBus = new EventEmitter();
// Events we may emit: 'avatar.equip' | 'bank.transfer' | 'shop.purchase'

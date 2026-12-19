import { SUPPORT_TOPIC, SUPPORT_TOPIC_ENUM } from "./types.js";

export function resolveTicketTopicEnum(topic:SUPPORT_TOPIC):SUPPORT_TOPIC_ENUM {
    switch (topic) {
        case "Wallet funding":
            return "WALLET_FUNDING"
        case "Failed or pending transaction":
            return "FAILED_OR_PENDING_TRANSACTION"
        case "Account or login":
            return "ACCOUNT_OR_LOGIN"
        default:
            return "OTHERS"
    }
}
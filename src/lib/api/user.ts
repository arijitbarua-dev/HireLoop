import { headers } from "next/headers";
import { auth } from "../auth";


const BASE_URL = process.env.NEXT_PUBLIC_SERVER_BASE_URL;


export const getUsers = async () => {
    const users = await auth.api.listUsers({
        query: {
            sortBy: "name", // The field to sort by.
            sortDirection: "desc", // The direction to sort by.
        },
        // This endpoint requires session cookies.
        headers: await headers(),
    });
    return users;
}
export async function getMyProfile(authToken: string) {
    const response = await fetch(`${BASE_URL}/users/me`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${authToken}`,
        },
    });
    return response.json();
}
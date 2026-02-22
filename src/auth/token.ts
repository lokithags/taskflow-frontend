/** Token management utilities — localStorage based. */

const TOKEN_KEY = 'jwt_access_token';

export const auth = {
    getToken(): string | null {
        return localStorage.getItem(TOKEN_KEY);
    },

    setToken(token: string): void {
        localStorage.setItem(TOKEN_KEY, token);
    },

    removeToken(): void {
        localStorage.removeItem(TOKEN_KEY);
    },

    isAuthenticated(): boolean {
        const token = this.getToken();
        if (!token) return false;

        try {
            const payload = JSON.parse(atob(token.split('.')[1]!));
            const expiry = payload.exp * 1000;
            if (Date.now() >= expiry) {
                this.removeToken();
                return false;
            }
            return true;
        } catch {
            this.removeToken();
            return false;
        }
    },
};

export const hasPermission = (permission) => {
    try {
        const permissions = JSON.parse(
            localStorage.getItem("permissions") || "[]"
        );

        return permissions.includes(permission);
    } catch (e) {
        console.error("Error reading permissions:", e);
        return false;
    }
};
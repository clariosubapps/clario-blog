export const isAdmin = ({ req: { user } }: any) => user?.role === 'admin'
export const isEditorUp = ({ req: { user } }: any) => ['admin', 'editor'].includes(user?.role)
export const isLoggedIn = ({ req: { user } }: any) => Boolean(user)

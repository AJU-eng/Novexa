package middlewares

import (
	"context"
	"encoding/json"
	"log"
	"myapp/utils"
	"net/http"
)

type contextKey string

const UserIDKey contextKey = "user_id"

// UserRoleKey carries the role claim from the access token.
//
// The role was always in the token but was dropped on the floor here, which
// left the app with no way to tell a support agent from a client on the server.
// The support section needs that to know which side of a conversation a caller
// is reading, so the claim is put in the context alongside the user id. It is
// read from the signed token rather than from a request header, so a caller
// cannot promote itself by sending one.
const UserRoleKey contextKey = "user_role"

func AuthMiddleware(next http.Handler) http.Handler {

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		cookie, err := r.Cookie("access_token")

		if err != nil {

			w.WriteHeader(http.StatusUnauthorized)
			log.Println(err)
			json.NewEncoder(w).Encode(map[string]string{
				"message": "token not found",
			})

			return
		}

		token := cookie.Value

		claims, err := utils.ValidateToken(token)

		if err != nil {

			w.WriteHeader(http.StatusUnauthorized)

			json.NewEncoder(w).Encode(map[string]string{
				"message": "invalid token",
			})

			return
		}

		userID, ok := claims["user_id"].(string)

		if !ok {

			w.WriteHeader(http.StatusUnauthorized)

			json.NewEncoder(w).Encode(map[string]string{
				"message": "invalid user id",
			})

			return
		}

		log.Println(userID)

		ctx := context.WithValue(r.Context(), UserIDKey, userID)

		// A token without a role claim is still accepted, it just arrives with
		// an empty role. Nothing in the app requires the claim today, and
		// rejecting here would lock out tokens issued before this change.
		if role, ok := claims["role"].(string); ok {
			ctx = context.WithValue(ctx, UserRoleKey, role)
		}

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

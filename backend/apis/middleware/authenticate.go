// Package authenticate Provides require login middleware
package authenticate

import (
	"fmt"
	"os"

	"github.com/gofiber/fiber/v3"
	"github.com/golang-jwt/jwt/v5"
)

func RequireLogin(c fiber.Ctx) error {
	token, err := jwt.Parse(c.Cookies("auth"), func(token *jwt.Token) (any, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	if err != nil {
		return c.SendString(err.Error())
	}

	if !token.Valid {
		return fmt.Errorf("invalid token")
	}
	return c.Next()
}

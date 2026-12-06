package utils

import (
	"io"
	"mime/multipart"
	"os"
	"path/filepath"

	"github.com/google/uuid"
)

func SaveFile(file multipart.File, header *multipart.FileHeader, folder string) (string, error) {
	err := os.MkdirAll(folder, os.ModePerm)

	if err != nil {
		return "", err
	}

	ext := filepath.Ext(header.Filename)

	filename := uuid.New().String() + ext

	path := filepath.Join(folder, filename)

	dst, err := os.Create(path)

	if err != nil {
		return "", err
	}

	defer dst.Close()

	_, err = io.Copy(dst, file)
	if err != nil {
		return "", err
	}

	return path, nil

}

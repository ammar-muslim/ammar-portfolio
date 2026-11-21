interface CloudinaryUploadResult {
  secure_url: string
}

const CLOUD_NAME = 'ybadr7w1'
const UPLOAD_PRESET = 'ammar portfolio'
const ASSET_FOLDER = 'portfolio'
const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Choose a JPEG, PNG, or WebP image.'
  }
  if (file.size > MAX_FILE_SIZE) {
    return 'Image size must be 5 MB or less.'
  }
  return null
}

export async function uploadProjectImage(
  file: File,
  onProgress: (progress: number) => void,
): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', UPLOAD_PRESET)
  formData.append('folder', ASSET_FOLDER)

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open(
      'POST',
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    )

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        try {
          const result = JSON.parse(request.responseText) as CloudinaryUploadResult
          if (!result.secure_url || !/^https?:\/\//i.test(result.secure_url)) {
            reject(new Error('Cloudinary did not return a valid image URL.'))
            return
          }
          resolve(result.secure_url)
        } catch {
          reject(new Error('Cloudinary returned an invalid upload response.'))
        }
        return
      }
      reject(new Error('Cloudinary rejected the image upload.'))
    }

    request.onerror = () => reject(new Error('Could not reach Cloudinary.'))
    request.send(formData)
  })
}

// Recebe o arquivo escolhido, reduz o tamanho e devolve a imagem em Base64
export function converterImagem(arquivo, larguraMaxima = 1200) {
  return new Promise((resolve, reject) => {
    const img = new Image()

    img.onload = () => {
      // Se a imagem for maior que 1200px, calcula a escala para reduzir
      const escala = Math.min(1, larguraMaxima / img.width)

      // Desenha a imagem reduzida num "quadro" invisível (canvas)
      const canvas = document.createElement('canvas')
      canvas.width = img.width * escala
      canvas.height = img.height * escala
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)

      URL.revokeObjectURL(img.src) // libera a memória
      resolve(canvas.toDataURL('image/jpeg', 0.8)) // converte para Base64 (JPEG, qualidade 80%)
    }

    img.onerror = () => reject(new Error('O arquivo escolhido não é uma imagem válida'))

    img.src = URL.createObjectURL(arquivo)
  })
}
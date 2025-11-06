const openCameraBtn = document.getElementById('openCamera');
const switchCameraBtn = document.getElementById('switchCamera');
const cameraContainer = document.getElementById('cameraContainer');
const video = document.getElementById('video');
const takePhotoBtn = document.getElementById('takePhoto');
const gallery = document.getElementById('gallery');

let stream = null;
let currentFacingMode = 'environment';
let photos = [];

// Cargar fotos guardadas
window.addEventListener('DOMContentLoaded', () => {
  const savedPhotos = JSON.parse(localStorage.getItem('photos') || '[]');
  photos = savedPhotos;
  renderGallery();
});

async function openCamera() {
  try {
    const constraints = {
      video: {
        facingMode: { exact: currentFacingMode },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    };

    stream = await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject = stream;
    cameraContainer.style.display = 'block';
    openCameraBtn.textContent = 'Cámara Abierta';
    openCameraBtn.disabled = true;

    console.log(`Cámara abierta (${currentFacingMode})`);
  } catch (error) {
    console.error('Error al acceder a la cámara:', error);
    alert('No se pudo acceder a la cámara. Verifica los permisos o si el dispositivo tiene esa cámara.');
  }
}

function takePhoto() {
  if (!stream) {
    alert('Primero debes abrir la cámara');
    return;
  }

  const track = stream.getVideoTracks()[0];
  const settings = track.getSettings();
  const canvas = document.createElement('canvas');

  canvas.width = settings.width;
  canvas.height = settings.height;

  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const imageDataURL = canvas.toDataURL('image/png');

  // Guardar y renderizar
  photos.unshift(imageDataURL);
  localStorage.setItem('photos', JSON.stringify(photos));
  renderGallery();

  console.log('📸 Foto capturada');
}

function renderGallery() {
  gallery.innerHTML = '';
  photos.forEach(photo => {
    const img = document.createElement('img');
    img.src = photo;
    img.className = 'photo';
    gallery.appendChild(img);
  });
}

function closeCamera() {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;

    cameraContainer.style.display = 'none';
    openCameraBtn.textContent = 'Abrir Cámara';
    openCameraBtn.disabled = false;

    console.log('🔒 Cámara cerrada');
  }
}

// (frontal/trasera)
async function switchCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
    alert('Tu dispositivo no soporta el cambio de cámara.');
    return;
  }

  const devices = await navigator.mediaDevices.enumerateDevices();
  const videoDevices = devices.filter(d => d.kind === 'videoinput');

  if (videoDevices.length < 2) {
    alert('Este dispositivo no tiene más de una cámara.');
    return;
  }

  currentFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';
  console.log('Cambiando a cámara:', currentFacingMode);

  closeCamera();
  openCamera();
}

// 🔒 Cerrar cámara al salir
window.addEventListener('beforeunload', () => closeCamera());

openCameraBtn.addEventListener('click', openCamera);
takePhotoBtn.addEventListener('click', takePhoto);
switchCameraBtn.addEventListener('click', switchCamera);

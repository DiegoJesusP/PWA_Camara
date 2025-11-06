const openCameraBtn = document.getElementById('openCamera');
const switchCameraBtn = document.getElementById('switchCamera');
const cameraContainer = document.getElementById('cameraContainer');
const video = document.getElementById('video');
const takePhotoBtn = document.getElementById('takePhoto');
const gallery = document.getElementById('gallery');
const cameraStatus = document.getElementById('cameraStatus');

let stream = null;
let currentFacingMode = 'environment'; // por defecto trasera
let photos = [];

// Cargar fotos guardadas
window.addEventListener('DOMContentLoaded', () => {
  const savedPhotos = JSON.parse(localStorage.getItem('photos') || '[]');
  photos = savedPhotos;
  renderGallery();
  updateCameraStatus();
});

// Abrir cámara
async function openCamera() {
  try {
    const constraints = {
      video: {
        facingMode: { ideal: currentFacingMode },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    };

    stream = await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject = stream;
    cameraContainer.style.display = 'block';
    openCameraBtn.textContent = 'Cámara Abierta';
    openCameraBtn.disabled = true;
    updateCameraStatus();

    console.log(`Cámara abierta (${currentFacingMode})`);
  } catch (error) {
    console.warn('No se pudo usar la cámara seleccionada. Intentando con configuración por defecto...');

    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
      video.srcObject = stream;
      cameraContainer.style.display = 'block';
      openCameraBtn.textContent = 'Cámara Abierta';
      openCameraBtn.disabled = true;
      currentFacingMode = 'default';
      updateCameraStatus();

      console.log('Cámara abierta (modo fallback)');
    } catch (err) {
      console.error('Error al acceder a la cámara:', err);
      alert('No se pudo acceder a la cámara. Verifica los permisos o si el dispositivo tiene cámara.');
    }
  }
}

// Tomar foto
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

  photos.unshift(imageDataURL);
  localStorage.setItem('photos', JSON.stringify(photos));
  renderGallery();

  console.log('Foto capturada');
}

// Renderizar galería
function renderGallery() {
  gallery.innerHTML = '';
  photos.forEach(photo => {
    const img = document.createElement('img');
    img.src = photo;
    img.className = 'photo';
    gallery.appendChild(img);
  });
}

// Cerrar cámara
function closeCamera() {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    cameraContainer.style.display = 'none';
    openCameraBtn.textContent = 'Abrir Cámara';
    openCameraBtn.disabled = false;
    updateCameraStatus();

    console.log('Cámara cerrada');
  }
}

// Cambiar cámara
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

// Actualizar estado visible
function updateCameraStatus() {
  let label = '';
  switch (currentFacingMode) {
    case 'user':
      label = 'Cámara actual: Frontal';
      break;
    case 'environment':
      label = 'Cámara actual: Trasera';
      break;
    case 'default':
    default:
      label = 'Cámara actual: Predeterminada del dispositivo';
      break;
  }
  cameraStatus.textContent = label;
}

// Cerrar cámara al salir
window.addEventListener('beforeunload', () => closeCamera());

openCameraBtn.addEventListener('click', openCamera);
takePhotoBtn.addEventListener('click', takePhoto);
switchCameraBtn.addEventListener('click', switchCamera);

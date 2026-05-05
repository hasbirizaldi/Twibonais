import React, { useRef, useState, useEffect } from "react";
import { Stage, Layer, Image as KonvaImage } from "react-konva";
import "./App.css";

function App() {
  const stageRef = useRef();

  const lastDist = useRef(0);

  const [userImage, setUserImage] = useState(null);
  const [frameImage, setFrameImage] = useState(null);

  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const [isPinching, setIsPinching] = useState(false);

  // load frame
  useEffect(() => {
    const img = new window.Image();
    img.src = "/frame.png";
    img.onload = () => setFrameImage(img);
  }, []);

  // upload
  const handleUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = () => {
      const img = new window.Image();
      img.src = reader.result;
      img.onload = () => {
        setUserImage(img);
        setScale(1);
        setPosition({ x: 0, y: 0 });
      };
    };

    if (file) reader.readAsDataURL(file);
  };

  // ===== DESKTOP ZOOM =====
  const handleWheel = (e) => {
    e.evt.preventDefault();

    const stage = stageRef.current;
    const pointer = stage.getPointerPosition();

    const scaleBy = 1.05;
    const newScale =
      e.evt.deltaY > 0 ? scale / scaleBy : scale * scaleBy;

    const pointTo = {
      x: (pointer.x - position.x) / scale,
      y: (pointer.y - position.y) / scale,
    };

    const newPos = {
      x: pointer.x - pointTo.x * newScale,
      y: pointer.y - pointTo.y * newScale,
    };

    setScale(newScale);
    setPosition(newPos);
  };

  // ===== HELPER =====
  const getDistance = (p1, p2) => {
    return Math.sqrt(
      Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2)
    );
  };

  const getCenter = (p1, p2) => {
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
    };
  };

  // ===== PINCH ZOOM MOBILE =====
  const handleTouchMove = (e) => {
    const touch1 = e.evt.touches[0];
    const touch2 = e.evt.touches[1];

    if (touch1 && touch2) {
      setIsPinching(true);

      const p1 = { x: touch1.clientX, y: touch1.clientY };
      const p2 = { x: touch2.clientX, y: touch2.clientY };

      const dist = getDistance(p1, p2);
      const center = getCenter(p1, p2);

      if (!lastDist.current) {
        lastDist.current = dist;
        return;
      }

      // biar gak getar
      if (Math.abs(dist - lastDist.current) < 2) return;

      // smoothing biar halus
      const scaleBy = 1 + (dist - lastDist.current) * 0.002;
      const newScale = scale * scaleBy;

      const pointTo = {
        x: (center.x - position.x) / scale,
        y: (center.y - position.y) / scale,
      };

      const newPos = {
        x: center.x - pointTo.x * newScale,
        y: center.y - pointTo.y * newScale,
      };

      setScale(newScale);
      setPosition(newPos);

      lastDist.current = dist;
    }
  };

  // reset pinch
  const handleTouchEnd = () => {
    lastDist.current = 0;
    setIsPinching(false);
  };

  // ===== DOWNLOAD =====
  const handleDownload = () => {
    const uri = stageRef.current.toDataURL({ pixelRatio: 3 });
    const link = document.createElement("a");
    link.download = "twibbon.png";
    link.href = uri;
    link.click();
  };

  return (
  <div className="app-container">
    <h2 className="title">Twibon WKWKWK 😎</h2>

    <div className="upload-box">
      <input type="file" accept="image/*" onChange={handleUpload} />
    </div>

    <div className="canvas-wrapper">
      <div className="konva-container">
        <Stage
          width={400}
          height={400}
          ref={stageRef}
          onWheel={handleWheel}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ touchAction: "none" }}
        >
          <Layer>
            {userImage && (
              <KonvaImage
                image={userImage}
                x={position.x}
                y={position.y}
                draggable={!isPinching}
                scaleX={scale}
                scaleY={scale}
                onDragEnd={(e) => {
                  setPosition({
                    x: e.target.x(),
                    y: e.target.y(),
                  });
                }}
              />
            )}

            {frameImage && (
              <KonvaImage
                image={frameImage}
                x={0}
                y={0}
                width={400}
                height={400}
                listening={false}
              />
            )}
          </Layer>
        </Stage>
      </div>
    </div>

    <p className="info">Drag = geser | Cubit / Scroll = zoom</p>

    <button className="download-btn" onClick={handleDownload}>
      Donlot Cuy 🚀
    </button>
  </div>
);
}

export default App;
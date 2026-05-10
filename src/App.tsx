/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Gallery } from './Gallery';
import { Crop } from './Crop';

export default function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <div className="h-screen w-full bg-black overscroll-none overflow-hidden max-w-md mx-auto relative shadow-2xl">
      {selectedImage ? (
        <Crop url={selectedImage} onCancel={() => setSelectedImage(null)} />
      ) : (
        <Gallery onSelect={setSelectedImage} />
      )}
    </div>
  );
}

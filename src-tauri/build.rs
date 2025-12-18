use std::fs;
use std::path::Path;

fn main() {
  // Tauri on Windows expects an .ico at `icons/icon.ico` to generate a Win32 resource file.
  // Generate a tiny (1x1) valid ICO if the project doesn't have one yet.
  let icons_dir = Path::new("icons");
  let ico_path = icons_dir.join("icon.ico");

  let _ = fs::create_dir_all(icons_dir);

  // ICO header + single entry + BMP/DIB payload.
  // Using a BMP/DIB payload avoids any PNG decoder quirks/CRC issues in downstream tooling.
  // https://en.wikipedia.org/wiki/ICO_(file_format)
  // DIB: BITMAPINFOHEADER (40) + pixel (4) + AND mask row padded to 32 bits (4) = 48 bytes.
  let dib_len: u32 = 48;

  let mut ico: Vec<u8> = Vec::with_capacity(6 + 16 + dib_len as usize);
  // ICONDIR
  ico.extend_from_slice(&[0x00, 0x00, 0x01, 0x00, 0x01, 0x00]);
  // ICONDIRENTRY
  ico.push(0x01); // width
  ico.push(0x01); // height
  ico.push(0x00); // color count
  ico.push(0x00); // reserved
  ico.extend_from_slice(&[0x01, 0x00]); // planes
  ico.extend_from_slice(&[0x20, 0x00]); // bit count (32)
  ico.extend_from_slice(&dib_len.to_le_bytes()); // bytes in resource
  ico.extend_from_slice(&(22u32).to_le_bytes()); // image offset

  // BITMAPINFOHEADER
  ico.extend_from_slice(&40u32.to_le_bytes()); // biSize
  ico.extend_from_slice(&1i32.to_le_bytes()); // biWidth
  ico.extend_from_slice(&2i32.to_le_bytes()); // biHeight (includes AND mask => 2 * height)
  ico.extend_from_slice(&1u16.to_le_bytes()); // biPlanes
  ico.extend_from_slice(&32u16.to_le_bytes()); // biBitCount
  ico.extend_from_slice(&0u32.to_le_bytes()); // biCompression (BI_RGB)
  ico.extend_from_slice(&4u32.to_le_bytes()); // biSizeImage
  ico.extend_from_slice(&0i32.to_le_bytes()); // biXPelsPerMeter
  ico.extend_from_slice(&0i32.to_le_bytes()); // biYPelsPerMeter
  ico.extend_from_slice(&0u32.to_le_bytes()); // biClrUsed
  ico.extend_from_slice(&0u32.to_le_bytes()); // biClrImportant

  // Pixel data (BGRA). Fully transparent pixel.
  ico.extend_from_slice(&[0x00, 0x00, 0x00, 0x00]);

  // AND mask row (padded to 32 bits). 0 => not transparent via mask.
  ico.extend_from_slice(&[0x00, 0x00, 0x00, 0x00]);

  let should_write = match fs::read(&ico_path) {
    Ok(existing) => existing != ico,
    Err(_) => true,
  };

  if should_write {
    let _ = fs::write(&ico_path, ico);
  }

  tauri_build::build()
}

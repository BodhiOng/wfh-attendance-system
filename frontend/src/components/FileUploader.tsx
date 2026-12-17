type FileUploaderProps = {
  preview: string;
  onFile: (file?: File) => void;
};

export function FileUploader({ preview, onFile }: FileUploaderProps) {
  return (
    <label className="upload-zone">
      {preview ? (
        <img src={preview} alt="Selected attendance preview" />
      ) : (
        <>
          <span className="upload-icon">＋</span>
          <strong>Choose a work photo</strong>
          <span>JPG or PNG, up to 5 MB</span>
        </>
      )}
      <input
        type="file"
        accept="image/jpeg,image/png"
        onChange={(event) => onFile(event.target.files?.[0])}
      />
    </label>
  );
}

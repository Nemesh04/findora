import React from "react";
import { ImagePlus, X } from "lucide-react";

const ReportImageUpload = ({ files, setFiles }) => {
    const handleChange = (event) => {
        const selected = Array.from(event.target.files || []);
        const valid = selected.filter((file) => file.type.startsWith("image/"));

        if (valid.length !== selected.length) {
            alert("Please select image files only.");
        }

        setFiles((previous) => [...previous, ...valid].slice(0, 5));
        event.target.value = "";
    };

    const removeImage = (index) => {
        setFiles((previous) => previous.filter((_, i) => i !== index));
    };

    return (
        <div className="report-upload">
            <label className="report-upload-zone">
                <ImagePlus size={28} />
                <strong>Upload item images</strong>
                <span>PNG, JPG or WEBP · Maximum 5 images</span>
                <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleChange}
                />
            </label>

            {files.length > 0 && (
                <div className="report-upload-preview">
                    {files.map((file, index) => (
                        <div className="upload-preview-item" key={`${file.name}-${index}`}>
                            <img src={URL.createObjectURL(file)} alt={file.name} />
                            <button type="button" onClick={() => removeImage(index)}>
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ReportImageUpload;
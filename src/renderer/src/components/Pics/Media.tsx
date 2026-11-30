import styled from "styled-components";

function isVideo(path: string): boolean {
    return /\.mp4$/.test(path);
}

type MediaProps = {
    src: string;
    alt?: string;
}

const VideoWrapper = styled.div`
    display: block;
`;

function Media({ src, alt }): React.JSX.Element {
    return (
        isVideo(src)
            //? <video className="pic"><source src={src} /></video>
            ? (<VideoWrapper className="pic">
                <p>Video preview not available</p>
                <p>Source URL: {src}</p>
            </VideoWrapper>)
            : <img className="pic" src={src} alt={alt} />
    );
}

export { type MediaProps, Media };
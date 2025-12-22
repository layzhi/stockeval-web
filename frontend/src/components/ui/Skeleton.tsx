import './Skeleton.css';

interface SkeletonProps {
  className?: string;
  height?: string | number;
  width?: string | number;
  variant?: 'text' | 'rect' | 'circle';
}

const Skeleton = ({ className = '', height, width, variant = 'rect' }: SkeletonProps) => {
  const style = {
    height: height,
    width: width,
  };

  return <div className={`skeleton ${variant} ${className}`} style={style}></div>;
};

export default Skeleton;

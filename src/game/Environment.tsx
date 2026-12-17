import cloud1Img from '../assets/clouds/cloud1.png';
import cloud2Img from '../assets/clouds/cloud2.png';
import cloud3Img from '../assets/clouds/cloud3.png';

export function Environment() {
  return (
    <div className="env-layer" aria-hidden="true">
      <img src={cloud1Img} alt="" className="env-cloud c1" />
      <img src={cloud2Img} alt="" className="env-cloud c2" />
      <img src={cloud3Img} alt="" className="env-cloud c3" />
      <div className="env-pixel" style={{ left: '12%', top: '22%' }} />
      <div
        className="env-pixel"
        style={{ left: '78%', top: '18%', animationDelay: '-2s' }}
      />
      <div
        className="env-pixel"
        style={{ left: '55%', top: '8%', animationDelay: '-4s' }}
      />
      <div className="env-plant" style={{ left: '8%' }} />
      <div className="env-plant" style={{ left: '18%', animationDelay: '-1s' }} />
      <div className="env-plant" style={{ right: '10%', left: 'auto' }} />
      <div className="env-blink" style={{ right: '14%', top: '16%' }} />
    </div>
  );
}

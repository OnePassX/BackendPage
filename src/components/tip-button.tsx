

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"


export function TipButton({
	view,
    label,
	variant = "ghost",
	size = "sm",
	onClick,
	side = "top",
}: {
	view: React.ReactNode;
    label: string;
	variant?: "ghost" | "default" | "outline" | "secondary" | "destructive" | "link" ;
	size?: "sm" | "lg" | "default" | "xs" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";
	onClick: (e?:any) => void;
	side?: "top" | "bottom" | "left" | "right";
}) { 
	return (
		<Tooltip>
			<TooltipTrigger render={
				<Button variant={variant} size={size} onClick={(e?)=>onClick(e)}>{view}</Button>
			}>
			</TooltipTrigger >
			<TooltipContent side={side}>
                { label }
			</TooltipContent>
    	</Tooltip>
	)
};

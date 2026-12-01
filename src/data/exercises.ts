// Catalogue des exercices.
// Les images viennent de la base libre « free-exercise-db » (domaine public).
// L'identifiant de chaque exercice est aussi le nom du dossier d'images.

export type Pattern =
  | 'squat' | 'hinge' | 'lunge' | 'glute' | 'quadIso' | 'hamIso' | 'calves'
  | 'pushH' | 'pushIncline' | 'chestIso' | 'pushV' | 'lateral' | 'rearDelt'
  | 'pullV' | 'pullH' | 'biceps' | 'triceps' | 'core'
  | 'bwLegs' | 'bwPush' | 'bwPull' | 'bwGlute' | 'bwCore' | 'bwAbsLow' | 'bwObliques' | 'bwCardio'
  | 'stretch' | 'cardio'

export type Equip = 'barre' | 'haltères' | 'poulie' | 'machine' | 'poids du corps' | 'cardio'

export interface Exercise {
  id: string
  name: string
  pattern: Pattern
  muscles: string
  equip: Equip
  /** 's' : l'exercice se mesure en secondes. */
  unit: 'reps' | 's'
  /** Zone étirée (étirements seulement). */
  zone?: string
  tips: string
}

type Row = [id: string, name: string, muscles: string, equip: Equip, tips: string, unit?: 's']

const B: Equip = 'barre', H: Equip = 'haltères', P: Equip = 'poulie', M: Equip = 'machine', C: Equip = 'poids du corps'

const data: Partial<Record<Pattern, Row[]>> = {
  squat: [
    ['Barbell_Squat', 'Squat barre', 'Quadriceps, fessiers', B, 'Posez la barre sur les trapèzes. Descendez les hanches en arrière, dos droit, jusqu\'à la parallèle. Poussez dans les talons.'],
    ['Front_Barbell_Squat', 'Squat avant', 'Quadriceps, gainage', B, 'Posez la barre sur l\'avant des épaules, coudes hauts. Gardez le buste droit pendant la descente.'],
    ['Leg_Press', 'Presse à cuisses', 'Quadriceps, fessiers', M, 'Placez les pieds à la largeur des épaules. Descendez jusqu\'à 90°. Ne verrouillez pas les genoux en haut.'],
    ['Hack_Squat', 'Hack squat', 'Quadriceps', M, 'Calez le dos et les épaules contre le dossier. Descendez lentement. Poussez sans décoller les talons.'],
    ['Smith_Machine_Squat', 'Squat barre guidée', 'Quadriceps, fessiers', M, 'Placez les pieds un peu en avant de la barre. Descendez jusqu\'à la parallèle. Gardez le dos droit.'],
    ['Goblet_Squat', 'Goblet squat', 'Quadriceps, fessiers', H, 'Tenez un haltère contre la poitrine. Descendez entre les genoux, buste droit. Remontez en poussant le sol.'],
  ],
  hinge: [
    ['Romanian_Deadlift', 'Soulevé de terre roumain', 'Ischio-jambiers, fessiers', B, 'Gardez les genoux un peu fléchis. Reculez les hanches et descendez la barre le long des jambes. Gardez le dos plat.'],
    ['Barbell_Deadlift', 'Soulevé de terre', 'Chaîne postérieure', B, 'Placez la barre contre les tibias. Gardez le dos plat et serrez les abdominaux. Poussez le sol puis tendez les hanches.'],
    ['Stiff-Legged_Dumbbell_Deadlift', 'Soulevé de terre jambes tendues haltères', 'Ischio-jambiers', H, 'Descendez les haltères le long des jambes, dos plat. Remontez avec les fessiers.'],
    ['Hyperextensions_Back_Extensions', 'Extensions lombaires', 'Lombaires, fessiers', M, 'Calez les hanches sur le coussin. Descendez le buste, puis remontez jusqu\'à l\'alignement. Ne cambrez pas en haut.'],
    ['Pull_Through', 'Pull through à la poulie', 'Fessiers, ischio-jambiers', P, 'Tournez le dos à la poulie basse. Tenez la corde entre les jambes. Reculez les hanches, puis poussez-les en avant.'],
  ],
  lunge: [
    ['Dumbbell_Lunges', 'Fentes avant haltères', 'Quadriceps, fessiers', H, 'Faites un grand pas en avant. Descendez le genou arrière près du sol. Gardez le buste droit.'],
    ['Barbell_Walking_Lunge', 'Fentes marchées', 'Quadriceps, fessiers', B, 'Avancez en fentes. Changez de jambe à chaque pas. Gardez le genou avant au-dessus du pied.'],
    ['Split_Squat_with_Dumbbells', 'Squat bulgare', 'Quadriceps, fessiers', H, 'Posez le pied arrière sur un banc. Descendez à la verticale. Poussez avec la jambe avant.'],
    ['Dumbbell_Step_Ups', 'Montées sur banc', 'Quadriceps, fessiers', H, 'Posez un pied sur le banc. Montez avec cette jambe seulement. Contrôlez la descente.'],
    ['Dumbbell_Rear_Lunge', 'Fentes arrière haltères', 'Fessiers, quadriceps', H, 'Faites un pas en arrière. Descendez le genou arrière près du sol. Revenez avec la jambe avant.'],
  ],
  glute: [
    ['Barbell_Hip_Thrust', 'Hip thrust', 'Fessiers', B, 'Appuyez le haut du dos sur un banc, barre sur les hanches. Montez les hanches et serrez les fessiers 1 seconde.'],
    ['Barbell_Glute_Bridge', 'Pont fessier barre', 'Fessiers', B, 'Allongez-vous sur le sol, barre sur les hanches. Montez les hanches. Serrez les fessiers en haut.'],
    ['One-Legged_Cable_Kickback', 'Kickback à la poulie', 'Fessiers', P, 'Attachez la sangle à la cheville. Poussez la jambe en arrière sans cambrer le dos.'],
    ['Thigh_Abductor', 'Machine abducteurs', 'Moyen fessier', M, 'Écartez les genoux lentement. Revenez sous contrôle. Gardez le dos contre le dossier.'],
  ],
  quadIso: [
    ['Leg_Extensions', 'Leg extension', 'Quadriceps', M, 'Tendez les jambes complètement. Gardez la position 1 seconde. Descendez lentement.'],
    ['Single-Leg_Leg_Extension', 'Leg extension 1 jambe', 'Quadriceps', M, 'Travaillez 1 jambe à la fois. Tendez la jambe, puis descendez lentement.'],
    ['Narrow_Stance_Leg_Press', 'Presse pieds serrés', 'Quadriceps', M, 'Placez les pieds serrés et bas sur la plateforme. Descendez sous contrôle.'],
  ],
  hamIso: [
    ['Lying_Leg_Curls', 'Leg curl allongé', 'Ischio-jambiers', M, 'Ramenez les talons vers les fessiers. Gardez les hanches sur le banc. Descendez lentement.'],
    ['Seated_Leg_Curl', 'Leg curl assis', 'Ischio-jambiers', M, 'Calez les cuisses sous le coussin. Fléchissez les genoux à fond. Remontez lentement.'],
    ['Standing_Leg_Curl', 'Leg curl debout', 'Ischio-jambiers', M, 'Travaillez 1 jambe à la fois. Ramenez le talon vers le fessier sans bouger la hanche.'],
  ],
  calves: [
    ['Standing_Calf_Raises', 'Mollets debout', 'Mollets', M, 'Montez sur la pointe des pieds le plus haut possible. Descendez les talons sous la marche.'],
    ['Seated_Calf_Raise', 'Mollets assis', 'Mollets (soléaire)', M, 'Posez les coussins sur les genoux. Montez les talons, pause 1 seconde, puis descendez lentement.'],
    ['Calf_Press_On_The_Leg_Press_Machine', 'Mollets à la presse', 'Mollets', M, 'Posez la pointe des pieds en bas de la plateforme. Poussez avec les chevilles seulement.'],
    ['Smith_Machine_Calf_Raise', 'Mollets barre guidée', 'Mollets', M, 'Placez la pointe des pieds sur une cale. Montez et descendez avec une grande amplitude.'],
  ],
  pushH: [
    ['Barbell_Bench_Press_-_Medium_Grip', 'Développé couché barre', 'Pectoraux, triceps', B, 'Serrez les omoplates. Descendez la barre sur le milieu de la poitrine. Poussez sans décoller les fessiers.'],
    ['Dumbbell_Bench_Press', 'Développé couché haltères', 'Pectoraux, triceps', H, 'Descendez les haltères au niveau de la poitrine, coudes à 45°. Poussez vers le haut.'],
    ['Machine_Bench_Press', 'Développé machine', 'Pectoraux', M, 'Réglez le siège : les poignées sont au niveau de la poitrine. Poussez, puis revenez lentement.'],
    ['Smith_Machine_Bench_Press', 'Développé couché barre guidée', 'Pectoraux, triceps', M, 'Placez le banc sous la barre. Descendez sur le milieu de la poitrine. Poussez.'],
    ['Leverage_Chest_Press', 'Chest press convergente', 'Pectoraux', M, 'Gardez le dos contre le dossier et les omoplates serrées. Poussez, puis contrôlez le retour.'],
  ],
  pushIncline: [
    ['Barbell_Incline_Bench_Press_-_Medium_Grip', 'Développé incliné barre', 'Haut des pectoraux', B, 'Réglez le banc à 30°. Descendez la barre sur le haut de la poitrine. Poussez.'],
    ['Incline_Dumbbell_Press', 'Développé incliné haltères', 'Haut des pectoraux', H, 'Réglez le banc à 30°. Descendez les haltères sur les côtés de la poitrine. Poussez.'],
    ['Leverage_Incline_Chest_Press', 'Développé incliné machine', 'Haut des pectoraux', M, 'Gardez les omoplates serrées. Poussez vers le haut. Revenez lentement.'],
    ['Smith_Machine_Incline_Bench_Press', 'Développé incliné barre guidée', 'Haut des pectoraux', M, 'Réglez le banc à 30° sous la barre. Descendez sur le haut de la poitrine.'],
  ],
  chestIso: [
    ['Cable_Crossover', 'Écartés à la poulie haute', 'Pectoraux', P, 'Avancez d\'un pas. Ramenez les mains devant vous, coudes un peu fléchis. Revenez lentement.'],
    ['Butterfly', 'Pec deck', 'Pectoraux', M, 'Gardez le dos contre le dossier. Ramenez les bras devant vous. Serrez 1 seconde.'],
    ['Dumbbell_Flyes', 'Écartés couchés haltères', 'Pectoraux', H, 'Ouvrez les bras, coudes un peu fléchis. Descendez jusqu\'à l\'étirement. Remontez en arc de cercle.'],
    ['Low_Cable_Crossover', 'Écartés à la poulie basse', 'Haut des pectoraux', P, 'Partez mains basses. Montez les mains devant le visage. Revenez lentement.'],
    ['Incline_Dumbbell_Flyes', 'Écartés inclinés haltères', 'Haut des pectoraux', H, 'Réglez le banc à 30°. Ouvrez les bras jusqu\'à l\'étirement. Remontez sans choquer les haltères.'],
  ],
  pushV: [
    ['Dumbbell_Shoulder_Press', 'Développé épaules haltères', 'Épaules, triceps', H, 'Asseyez-vous, dos calé. Poussez les haltères au-dessus de la tête. Descendez au niveau des oreilles.'],
    ['Barbell_Shoulder_Press', 'Développé militaire', 'Épaules, triceps', B, 'Partez barre sur le haut de la poitrine. Poussez au-dessus de la tête. Serrez les abdominaux.'],
    ['Machine_Shoulder_Military_Press', 'Développé épaules machine', 'Épaules', M, 'Réglez le siège : les poignées sont au niveau des épaules. Poussez, puis revenez lentement.'],
    ['Arnold_Dumbbell_Press', 'Développé Arnold', 'Épaules', H, 'Partez paumes vers vous. Tournez les poignets pendant la montée. Finissez paumes vers l\'avant.'],
    ['Smith_Machine_Overhead_Shoulder_Press', 'Développé épaules barre guidée', 'Épaules, triceps', M, 'Asseyez-vous sous la barre. Descendez la barre au niveau du menton. Poussez.'],
  ],
  lateral: [
    ['Side_Lateral_Raise', 'Élévations latérales haltères', 'Deltoïdes moyens', H, 'Montez les bras sur les côtés jusqu\'aux épaules. Gardez les coudes un peu fléchis. Descendez lentement.'],
    ['Standing_Low-Pulley_Deltoid_Raise', 'Élévations latérales poulie', 'Deltoïdes moyens', P, 'Tenez la poignée de la poulie basse avec la main opposée. Montez le bras sur le côté.'],
    ['Seated_Side_Lateral_Raise', 'Élévations latérales assis', 'Deltoïdes moyens', H, 'Asseyez-vous pour limiter l\'élan. Montez les haltères jusqu\'aux épaules.'],
    ['Cable_Seated_Lateral_Raise', 'Élévations latérales poulie assis', 'Deltoïdes moyens', P, 'Asseyez-vous à côté de la poulie basse. Montez le bras sur le côté sans élan.'],
  ],
  rearDelt: [
    ['Face_Pull', 'Face pull', 'Arrière d\'épaules, trapèzes', P, 'Tirez la corde vers le visage. Écartez les mains et montez les coudes. Revenez lentement.'],
    ['Reverse_Machine_Flyes', 'Pec deck inversé', 'Arrière d\'épaules', M, 'Asseyez-vous face à la machine. Ouvrez les bras vers l\'arrière. Serrez les omoplates.'],
    ['Seated_Bent-Over_Rear_Delt_Raise', 'Oiseau assis haltères', 'Arrière d\'épaules', H, 'Penchez le buste sur les cuisses. Montez les haltères sur les côtés. Ne montez pas les épaules.'],
    ['Cable_Rear_Delt_Fly', 'Oiseau à la poulie', 'Arrière d\'épaules', P, 'Croisez les câbles devant vous. Ouvrez les bras vers l\'arrière, bras presque tendus.'],
  ],
  pullV: [
    ['Wide-Grip_Lat_Pulldown', 'Tirage vertical prise large', 'Grand dorsal', P, 'Tirez la barre vers le haut de la poitrine. Descendez les coudes vers les hanches. Remontez lentement.'],
    ['Pullups', 'Tractions', 'Grand dorsal, biceps', C, 'Partez bras tendus. Montez le menton au-dessus de la barre. Descendez sous contrôle.'],
    ['Close-Grip_Front_Lat_Pulldown', 'Tirage vertical prise serrée', 'Grand dorsal', P, 'Tirez la poignée vers la poitrine. Gardez le buste droit. Remontez lentement.'],
    ['Underhand_Cable_Pulldowns', 'Tirage vertical supination', 'Grand dorsal, biceps', P, 'Tenez la barre paumes vers vous. Tirez vers la poitrine. Serrez les omoplates.'],
    ['V-Bar_Pulldown', 'Tirage vertical poignée V', 'Grand dorsal', P, 'Tirez la poignée en V vers la poitrine. Gardez les coudes près du corps.'],
    ['Chin-Up', 'Tractions supination', 'Grand dorsal, biceps', C, 'Tenez la barre paumes vers vous. Montez le menton au-dessus de la barre. Descendez lentement.'],
  ],
  pullH: [
    ['Seated_Cable_Rows', 'Tirage horizontal poulie', 'Milieu du dos', P, 'Tirez la poignée vers le nombril. Serrez les omoplates. Gardez le buste droit.'],
    ['Bent_Over_Barbell_Row', 'Rowing barre', 'Dos', B, 'Penchez le buste à 45°, dos plat. Tirez la barre vers le nombril. Descendez sous contrôle.'],
    ['One-Arm_Dumbbell_Row', 'Rowing haltère 1 bras', 'Dos', H, 'Posez une main et un genou sur le banc. Tirez l\'haltère vers la hanche. Gardez le dos plat.'],
    ['T-Bar_Row_with_Handle', 'Rowing T-bar', 'Dos', B, 'Gardez le dos plat et le buste penché. Tirez la poignée vers la poitrine.'],
    ['Leverage_Iso_Row', 'Rowing machine', 'Dos', M, 'Calez la poitrine contre le coussin. Tirez les poignées vers vous. Serrez les omoplates.'],
    ['Dumbbell_Incline_Row', 'Rowing haltères sur banc incliné', 'Dos', H, 'Allongez-vous sur le ventre sur un banc incliné. Tirez les haltères vers les hanches.'],
  ],
  biceps: [
    ['Barbell_Curl', 'Curl barre', 'Biceps', B, 'Gardez les coudes contre le corps. Montez la barre sans élan. Descendez lentement.'],
    ['Dumbbell_Bicep_Curl', 'Curl haltères', 'Biceps', H, 'Montez les haltères, paumes vers le haut. Gardez les coudes fixes.'],
    ['Hammer_Curls', 'Curl marteau', 'Biceps, avant-bras', H, 'Gardez les paumes face à face. Montez les haltères sans bouger les coudes.'],
    ['Incline_Dumbbell_Curl', 'Curl incliné haltères', 'Biceps', H, 'Asseyez-vous sur un banc incliné, bras vers le sol. Montez les haltères sans avancer les coudes.'],
    ['Preacher_Curl', 'Curl pupitre', 'Biceps', B, 'Posez les bras sur le pupitre. Montez la barre. Descendez presque jusqu\'à l\'extension.'],
    ['Standing_Biceps_Cable_Curl', 'Curl à la poulie', 'Biceps', P, 'Tenez la barre de la poulie basse. Montez les mains vers les épaules, coudes fixes.'],
    ['EZ-Bar_Curl', 'Curl barre EZ', 'Biceps', B, 'Tenez la barre EZ sur les parties inclinées. Montez sans élan. Descendez lentement.'],
  ],
  triceps: [
    ['Triceps_Pushdown_-_Rope_Attachment', 'Extensions triceps corde', 'Triceps', P, 'Gardez les coudes contre le corps. Poussez la corde vers le bas et écartez les mains.'],
    ['Triceps_Pushdown', 'Extensions triceps barre', 'Triceps', P, 'Gardez les coudes fixes. Poussez la barre jusqu\'à l\'extension complète. Remontez lentement.'],
    ['EZ-Bar_Skullcrusher', 'Barre au front', 'Triceps', B, 'Allongez-vous, bras verticaux. Descendez la barre vers le front. Tendez les bras.'],
    ['Cable_Rope_Overhead_Triceps_Extension', 'Extensions triceps au-dessus de la tête', 'Triceps', P, 'Tournez le dos à la poulie. Tendez les bras vers l\'avant, coudes près de la tête.'],
    ['Dips_-_Triceps_Version', 'Dips', 'Triceps, pectoraux', C, 'Gardez le buste droit. Descendez jusqu\'à 90° aux coudes. Poussez jusqu\'à l\'extension.'],
    ['Standing_Dumbbell_Triceps_Extension', 'Extension triceps haltère', 'Triceps', H, 'Tenez un haltère à 2 mains au-dessus de la tête. Descendez-le derrière la nuque. Tendez les bras.'],
    ['Dip_Machine', 'Dips machine', 'Triceps', M, 'Gardez les coudes près du corps. Poussez les poignées vers le bas. Remontez lentement.'],
  ],
  core: [
    ['Plank', 'Gainage planche', 'Abdominaux', C, 'Posez les avant-bras au sol. Alignez épaules, hanches et talons. Serrez les abdominaux et les fessiers.', 's'],
    ['Cable_Crunch', 'Crunch à la poulie', 'Abdominaux', P, 'Mettez-vous à genoux, corde derrière la tête. Enroulez le buste vers le sol.'],
    ['Hanging_Leg_Raise', 'Relevés de jambes suspendu', 'Abdominaux', C, 'Suspendez-vous à la barre. Montez les jambes sans balancer. Descendez lentement.'],
    ['Ab_Crunch_Machine', 'Crunch machine', 'Abdominaux', M, 'Enroulez le buste vers l\'avant. Soufflez pendant la contraction. Revenez lentement.'],
    ['Russian_Twist', 'Russian twist', 'Obliques', C, 'Asseyez-vous, buste incliné. Tournez les épaules de gauche à droite.'],
    ['Reverse_Crunch', 'Crunch inversé', 'Abdominaux', C, 'Allongez-vous. Ramenez les genoux vers la poitrine et décollez le bassin.'],
    ['Side_Bridge', 'Gainage latéral', 'Obliques', C, 'Appuyez-vous sur un avant-bras. Gardez le corps aligné. Changez de côté.', 's'],
    ['Ab_Roller', 'Roulette abdominaux', 'Abdominaux', C, 'Partez à genoux. Roulez vers l\'avant, dos plat. Revenez avec les abdominaux.'],
    ['Dead_Bug', 'Dead bug', 'Abdominaux profonds', C, 'Allongez-vous sur le dos. Tendez un bras et la jambe opposée. Gardez le bas du dos au sol.'],
  ],
  bwLegs: [
    ['Bodyweight_Squat', 'Squat poids du corps', 'Quadriceps, fessiers', C, 'Descendez les hanches en arrière, talons au sol. Remontez sans verrouiller les genoux.'],
    ['Freehand_Jump_Squat', 'Squat sauté', 'Quadriceps, fessiers', C, 'Descendez en squat. Sautez à la verticale. Amortissez la réception.'],
    ['Bodyweight_Walking_Lunge', 'Fentes marchées', 'Quadriceps, fessiers', C, 'Avancez en fentes. Descendez le genou arrière près du sol.'],
    ['Split_Squats', 'Fentes sur place', 'Quadriceps, fessiers', C, 'Gardez un pied devant et un pied derrière. Descendez à la verticale. Changez de jambe.'],
    ['Step-up_with_Knee_Raise', 'Montée sur chaise avec genou', 'Quadriceps, fessiers', C, 'Montez sur une chaise stable. Levez le genou opposé. Descendez sous contrôle.'],
  ],
  bwPush: [
    ['Pushups', 'Pompes', 'Pectoraux, triceps', C, 'Placez les mains sous les épaules. Gardez le corps aligné. Descendez la poitrine près du sol.'],
    ['Decline_Push-Up', 'Pompes pieds surélevés', 'Haut des pectoraux, épaules', C, 'Posez les pieds sur une chaise. Gardez le corps aligné pendant la descente.'],
    ['Push-Ups_-_Close_Triceps_Position', 'Pompes serrées', 'Triceps', C, 'Rapprochez les mains. Gardez les coudes le long du corps.'],
    ['Incline_Push-Up', 'Pompes inclinées', 'Pectoraux', C, 'Posez les mains sur un support stable. Descendez la poitrine vers le support.'],
    ['Push-Up_Wide', 'Pompes larges', 'Pectoraux', C, 'Écartez les mains plus que les épaules. Descendez la poitrine près du sol.'],
    ['Bench_Dips', 'Dips sur chaise', 'Triceps', C, 'Posez les mains sur le bord d\'une chaise. Descendez jusqu\'à 90° aux coudes. Poussez.'],
  ],
  bwPull: [
    ['Superman', 'Superman', 'Lombaires, dos', C, 'Allongez-vous sur le ventre. Décollez les bras et les jambes. Tenez 2 secondes.'],
    ['Inverted_Row', 'Tirage inversé sous table', 'Dos, biceps', C, 'Allongez-vous sous une table solide. Tirez la poitrine vers le bord. Gardez le corps aligné.'],
    ['Hyperextensions_With_No_Hyperextension_Bench', 'Extensions du dos au sol', 'Lombaires', C, 'Allongez-vous sur le ventre, mains aux tempes. Décollez la poitrine du sol.'],
  ],
  bwGlute: [
    ['Butt_Lift_Bridge', 'Pont fessier', 'Fessiers', C, 'Allongez-vous sur le dos, pieds au sol. Montez les hanches. Serrez les fessiers 1 seconde.'],
    ['Single_Leg_Glute_Bridge', 'Pont fessier 1 jambe', 'Fessiers', C, 'Tendez une jambe. Montez les hanches avec l\'autre jambe. Changez de côté.'],
    ['Glute_Kickback', 'Kickback au sol', 'Fessiers', C, 'Mettez-vous à 4 pattes. Poussez un talon vers le plafond. Ne cambrez pas le dos.'],
  ],
  bwCore: [
    ['Crunches', 'Crunch', 'Abdominaux', C, 'Enroulez les épaules vers le bassin. Gardez le bas du dos au sol.'],
    ['Sit-Up', 'Relevé de buste', 'Abdominaux', C, 'Allongez-vous, genoux fléchis. Montez le buste jusqu\'aux genoux. Descendez lentement.'],
    ['Tuck_Crunch', 'Crunch jambes levées', 'Abdominaux', C, 'Levez les jambes, genoux à 90°. Enroulez les épaules vers les genoux.'],
    ['Toe_Touchers', 'Crunch mains aux pieds', 'Abdominaux', C, 'Levez les jambes à la verticale. Montez les mains vers les pieds.'],
    ['Jackknife_Sit-Up', 'Portefeuille', 'Abdominaux', C, 'Allongez-vous, bras derrière la tête. Montez les bras et les jambes en même temps.'],
    ['Cocoons', 'Cocon', 'Abdominaux', C, 'Allongez-vous, bras derrière la tête. Ramenez les genoux et les bras vers la poitrine.'],
    ['Leg_Pull-In', 'Ramenés de genoux', 'Abdominaux', C, 'Asseyez-vous, mains derrière vous. Ramenez les genoux vers la poitrine, puis tendez les jambes.'],
  ],
  bwAbsLow: [
    ['Flutter_Kicks', 'Battements de jambes', 'Bas des abdominaux', C, 'Allongez-vous, jambes tendues près du sol. Faites des petits battements.', 's'],
    ['Scissor_Kick', 'Ciseaux', 'Bas des abdominaux', C, 'Croisez les jambes tendues près du sol. Gardez le bas du dos au sol.', 's'],
    ['Bent-Knee_Hip_Raise', 'Relevé de bassin', 'Bas des abdominaux', C, 'Allongez-vous, genoux fléchis. Ramenez les genoux vers la poitrine et décollez le bassin.'],
    ['Flat_Bench_Lying_Leg_Raise', 'Relevés de jambes allongé', 'Bas des abdominaux', C, 'Allongez-vous, jambes tendues. Montez les jambes à la verticale. Descendez lentement.'],
    ['Bottoms_Up', 'Chandelle', 'Bas des abdominaux', C, 'Levez les jambes à la verticale. Poussez les pieds vers le plafond et décollez le bassin.'],
    ['Seated_Leg_Tucks', 'Ramenés de genoux assis', 'Bas des abdominaux', C, 'Asseyez-vous au bord d\'une chaise. Ramenez les genoux vers la poitrine, puis tendez les jambes.'],
  ],
  bwObliques: [
    ['Air_Bike', 'Crunch vélo', 'Obliques', C, 'Amenez le coude vers le genou opposé. Alternez sans tirer sur la nuque.'],
    ['Cross-Body_Crunch', 'Crunch croisé', 'Obliques', C, 'Montez une épaule vers le genou opposé. Alternez les côtés.'],
    ['Oblique_Crunches_-_On_The_Floor', 'Crunch oblique au sol', 'Obliques', C, 'Couchez les genoux sur un côté. Enroulez le buste vers le haut. Changez de côté.'],
    ['Alternate_Heel_Touchers', 'Touches talons', 'Obliques', C, 'Allongez-vous, genoux fléchis. Touchez un talon, puis l\'autre, épaules décollées.'],
    ['Side_Jackknife', 'Portefeuille latéral', 'Obliques', C, 'Allongez-vous sur le côté. Montez le buste et la jambe du dessus en même temps. Changez de côté.'],
  ],
  bwCardio: [
    ['Mountain_Climbers', 'Mountain climbers', 'Corps entier', C, 'Partez en position de pompe. Ramenez les genoux vers la poitrine, vite et en alternance.', 's'],
    ['Rope_Jumping', 'Corde à sauter', 'Corps entier', C, 'Sautez sur la pointe des pieds. Gardez les coudes près du corps.', 's'],
    ['Star_Jump', 'Sauts en étoile', 'Corps entier', C, 'Sautez et écartez les bras et les jambes. Amortissez la réception.', 's'],
    ['Split_Jump', 'Fentes sautées', 'Jambes, cardio', C, 'Partez en fente. Sautez et changez de jambe en l\'air.', 's'],
  ],
}

const stretches: [id: string, name: string, zone: string, tips: string][] = [
  ['Childs_Pose', 'Posture de l\'enfant', 'dos', 'Asseyez-vous sur les talons. Tendez les bras loin devant. Respirez lentement.'],
  ['Cat_Stretch', 'Dos rond / dos creux', 'dos', 'Mettez-vous à 4 pattes. Arrondissez le dos, puis creusez-le lentement.'],
  ['Kneeling_Hip_Flexor', 'Fléchisseurs de hanche', 'jambes', 'Posez un genou au sol. Avancez le bassin. Gardez le buste droit.'],
  ['Seated_Floor_Hamstring_Stretch', 'Ischio-jambiers assis', 'jambes', 'Asseyez-vous jambes tendues. Penchez le buste vers les pieds, dos long.'],
  ['All_Fours_Quad_Stretch', 'Quadriceps', 'jambes', 'Attrapez un pied derrière vous. Ramenez le talon vers le fessier.'],
  ['Ankle_On_The_Knee', 'Fessiers (figure 4)', 'jambes', 'Allongez-vous. Posez une cheville sur le genou opposé. Tirez la cuisse vers vous.'],
  ['Calf_Stretch_Hands_Against_Wall', 'Mollets au mur', 'jambes', 'Posez les mains sur un mur. Reculez une jambe, talon au sol.'],
  ['Chest_And_Front_Of_Shoulder_Stretch', 'Pectoraux et épaules', 'haut', 'Posez la main sur un support. Tournez le buste du côté opposé.'],
  ['Shoulder_Stretch', 'Épaules', 'haut', 'Passez un bras devant la poitrine. Tirez-le avec l\'autre main.'],
  ['Triceps_Stretch', 'Triceps', 'haut', 'Levez un coude près de la tête. Poussez-le doucement avec l\'autre main.'],
  ['Overhead_Lat', 'Grand dorsal', 'haut', 'Levez un bras. Penchez le buste sur le côté opposé.'],
  ['Upper_Back_Stretch', 'Haut du dos', 'haut', 'Croisez les mains devant vous. Arrondissez le haut du dos.'],
  ['Knee_Across_The_Body', 'Torsion allongée', 'dos', 'Allongez-vous. Passez un genou de l\'autre côté du corps. Gardez les épaules au sol.'],
  ['Worlds_Greatest_Stretch', 'Grande fente avec rotation', 'jambes', 'Partez en grande fente. Posez une main au sol. Ouvrez l\'autre bras vers le plafond.'],
]

const cardio: [id: string, name: string, tips: string][] = [
  ['Running_Treadmill', 'Tapis de course', 'Gardez le buste droit et le regard devant vous.'],
  ['Rowing_Stationary', 'Rameur', 'Poussez avec les jambes, puis tirez avec les bras. Revenez dans l\'ordre inverse.'],
  ['Bicycling_Stationary', 'Vélo', 'Réglez la selle : la jambe est presque tendue en bas.'],
  ['Elliptical_Trainer', 'Elliptique', 'Gardez le buste droit. Poussez et tirez avec les bras.'],
  ['Stairmaster', 'Escalier', 'Ne vous appuyez pas sur les poignées. Posez le pied à plat.'],
]

export const EXERCISES: Exercise[] = [
  ...Object.entries(data).flatMap(([pattern, rows]) =>
    rows!.map(([id, name, muscles, equip, tips, unit]): Exercise => ({
      id, name, muscles, equip, tips, pattern: pattern as Pattern, unit: unit ?? 'reps',
    })),
  ),
  ...stretches.map(([id, name, zone, tips]): Exercise => ({
    id, name, zone, tips, pattern: 'stretch', muscles: 'Étirement', equip: C, unit: 's',
  })),
  ...cardio.map(([id, name, tips]): Exercise => ({
    id, name, tips, pattern: 'cardio', muscles: 'Cardio', equip: 'cardio', unit: 's',
  })),
]

export const EX: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]))

export const byPattern = (p: Pattern) => EXERCISES.filter((e) => e.pattern === p)

export const CARDIO_MODES = cardio.map(([id, name]) => ({ id, name }))

export const PATTERN_LABEL: Record<Pattern, string> = {
  squat: 'Squat / presse', hinge: 'Chaîne postérieure', lunge: 'Fentes', glute: 'Fessiers',
  quadIso: 'Quadriceps', hamIso: 'Ischio-jambiers', calves: 'Mollets',
  pushH: 'Pectoraux', pushIncline: 'Pectoraux (incliné)', chestIso: 'Écartés',
  pushV: 'Épaules', lateral: 'Épaules (latéral)', rearDelt: 'Arrière d\'épaules',
  pullV: 'Tirage vertical', pullH: 'Tirage horizontal', biceps: 'Biceps', triceps: 'Triceps',
  core: 'Abdominaux', bwLegs: 'Maison : jambes', bwPush: 'Maison : poussée', bwPull: 'Maison : dos',
  bwGlute: 'Maison : fessiers', bwCore: 'Maison : abdominaux', bwAbsLow: 'Maison : bas des abdominaux',
  bwObliques: 'Maison : obliques', bwCardio: 'Maison : cardio',
  stretch: 'Étirements', cardio: 'Cardio',
}

export const imageUrl = (id: string, n: 0 | 1) => `${import.meta.env.BASE_URL}ex/${id}/${n}.jpg`

export const youtubeSearchUrl = (e: Exercise) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${e.name} exercice technique`)}`

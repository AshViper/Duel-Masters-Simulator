---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1723行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L70 fn `creatureIfMet`
- L82 fn `asTamaseed`
- L90 fn `withGodLinks`
- L111 **export** fn `godLinkKinds`
- L118 **export** fn `psychicBackDef`
- L130 fn `withSouls`
- L150 fn `withSurvivors`
- L164 **export** fn `forbiddenDef`
- L188 **export** fn `isIgnored`
- L198 **export** fn `battleCards`
- L204 **export** fn `battleAndFields`
- L209 **export** fn `castleShields`
- L213 **export** fn `isCastleDef`
- L218 **export** fn `canSummonFromZone`
- L228 **export** fn `canChargeCard`
- L236 **export** fn `graveManaLocked`
- L242 **export** fn `zoneSummonSource`
- L259 fn `shieldCopyDef`
- L267 fn `hyperDef`
- L284 **export** fn `hyperizeCandidates`
- L302 **export** fn `manaHasAllCivs`
- L315 fn `payCivs`
- L322 fn `hasRace`
- L326 **export** fn `matchFilter`
- L336 **export** fn `matchTwinSpellSide`
- L345 fn `matchFilterImpl`
- L464 **export** fn `canTapAbility`
- L471 **export** fn `gearsOn`
- L476 **export** fn `matchFace`
- L499 **export** interface `ActiveStatic`
- L506 **export** fn `activeStatics`
- L510 fn `activeStaticsImpl`
- L531 **export** fn `abilitiesIgnored`
- L539 fn `turnIgnored`
- L553 fn `permanentIgnores`
- L564 **export** fn `spellEffectsIgnored`
- L571 fn `namedIgnored`
- L580 **export** fn `cardLabel`
- L597 **export** fn `shieldTriggerIgnored`
- L614 **export** fn `shieldTriggerLocked`
- L622 fn `ownerMatches`
- L626 fn `appliesToCreature`
- L636 fn `mergeKeywords`
- L651 **export** fn `keywords`
- L655 fn `keywordsImpl`
- L672 **export** fn `withoutAttackLocks`
- L678 **export** fn `ignoresAttackLocks`
- L682 **export** fn `power`
- L686 fn `powerImpl`
- L706 **export** fn `breakerCount`
- L726 fn `justDiving`
- L733 **export** fn `isUntargetable`
- L743 **export** fn `cannotBeAttacked`
- L749 **export** fn `oncePerTurnCostMods`
- L770 **export** fn `effectiveCost`
- L774 fn `effectiveCostImpl`
- L844 fn `civFloor`
- L849 **export** fn `evolveCount`
- L854 fn `bestEvolveTotal`
- L861 **export** fn `usesHyperEnergy`
- L869 **export** fn `sasageruCandidates`
- L881 **export** fn `minimalSacrifice`
- L896 **export** fn `playLimitReached`
- L911 **export** fn `isAura`
- L915 **export** fn `isCrossGear`
- L920 **export** fn `isGrCard`
- L925 **export** fn `canCross`
- L935 **export** fn `cannotLeaveNow`
- L945 **export** fn `cannotLose`
- L955 **export** fn `handProtected`
- L960 **export** fn `forcedAttackers`
- L965 **export** fn `entryBlocked`
- L976 **export** fn `useBlocked`
- L994 **export** fn `freeCross`
- L999 **export** fn `crossCost`
- L1011 **export** fn `crossPayment`
- L1016 **export** fn `playRestriction`
- L1050 **export** fn `isSummoningSick`
- L1059 **export** fn `canAttackWith`
- L1063 fn `canAttackWithImpl`
- L1082 **export** fn `attackTargets`
- L1086 fn `attackTargetsImpl`
- L1125 **export** fn `blockersFor`
- L1155 fn `wantsPermanent`
- L1159 **export** fn `targetCandidates`
- L1188 **export** fn `countQuantity`
- L1214 **export** fn `evalCondition`
- L1381 fn `simpleSpec`
- L1386 **export** fn `multiEvolveSpec`
- L1391 **export** fn `evolveSourceCandidates`
- L1404 **export** fn `validEvolveSources`
- L1415 **export** fn `defaultEvolveSources`
- L1439 **export** fn `evolutionBases`
- L1455 fn `matchesEvolvesFrom`
- L1464 **export** fn `canBeEvolutionSource`
- L1478 **export** fn `choosePayment`
- L1485 **export** fn `untappedPaySources`
- L1493 **export** fn `manaNumber`
- L1498 **export** fn `payMana`
- L1546 fn `assignCivs`
- L1564 **export** fn `altCost`
- L1586 **export** fn `altPayment`
- L1591 **export** fn `altPlaysOf`
- L1608 **export** fn `altUsable`
- L1624 **export** fn `canPlayAlt`
- L1632 **export** fn `fushigiCandidates`
- L1636 **export** fn `canPlay`
- L1640 fn `canPlayImpl`
- L1660 **export** fn `untappedManaCount`
- L1665 **export** fn `resolvingSpells`
- L1672 **export** fn `handCards`
- L1679 **export** fn `zoneList`
- L1683 **export** fn `isIdle`
- L1687 **export** fn `instancesIn`
- L1692 **export** fn `attackSwapCandidates`
- L1719 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1216 · and:1218 · or:1220 · compare:1222 · attackedThisTurn:1227 · selfIsEvolution:1229 · summonedThisTurn:1235 · castThisTurn:1237 · turnTally:1239 · chosenDistinctNames:1249 · didNot:1253 · leftBattleThisTurn:1255 · shieldLeftThisTurn:1257 · enteredFreeThisTurn:1259 · nthAttackThisTurn:1261 · enteredNamedThisTurn:1263 · firstAttackThisTurn:1265 · crossed:1267 · entry:1271 · godLinked:1280 · shieldForce:1282 · selfPower:1286 · paidWithRace:1291 · hadUnderCost:1293 · godLinkCount:1295 · selfMatches:1297 · attackingPlayer:1299 · shieldAddedThisTurn:1301 · destroyedThisTurn:1303 · selfAttacking:1305 · civsInBattle:1307 · gearAttached:1319 · selfTapped:1323 · wonBattleThisTurn:1325 · selfEnteredThisTurn:1327 · attackedWithPower:1329 · subjectEnteredFree:1333 · enteredThisTurn:1335 · underCount:1339 · opponentTurn:1341 · inExtraTurn:1343 · shieldsBrokenThisTurn:1345 · playedFreeThisTurn:1347 · enteredByRevolution:1351 · usedThisTurn:1353 · chosenMatches:1355 · selfEnteredByAlt:1359 · selfHyper:1361 · selfSealed:1363 · manaPutThisTurn:1365 · selfUntappedAtStart:1367 · firstTapThisTurn:1369

